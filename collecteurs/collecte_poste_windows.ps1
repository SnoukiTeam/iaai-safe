# Collecteur du poste pour Windows — PowerShell 5.1, présent sur tous les Windows 10 et 11.
# Même liste fermée (chemins-poste.json), même inventaire que collecte_poste.py. Rien à installer.
# Lecture seule ; aucun accès réseau ; seuls des noms et des nombres sortent.
#
# Usage :
#   powershell -NoProfile -ExecutionPolicy Bypass -File collecte_poste_windows.ps1 --plan
#   powershell -NoProfile -ExecutionPolicy Bypass -File collecte_poste_windows.ps1 --sortie inventaire.json
#   powershell -NoProfile -ExecutionPolicy Bypass -File collecte_poste_windows.ps1 --parc \\serveur\diagnostic-ia$ --cle-parc <clé>
#   powershell -NoProfile -ExecutionPolicy Bypass -File collecte_poste_windows.ps1 --parc \\serveur\diagnostic-ia$ --service "Comptabilité"
#   powershell -NoProfile -ExecutionPolicy Bypass -File collecte_poste_windows.ps1 --identifiant-pour <MACHINE> <utilisateur> --cle-parc <clé>
# Mode restreint de PowerShell (« Constrained Language », imposé par AppLocker ou WDAC aux scripts
# non autorisés) : le script s'arrête proprement et explique quoi faire, sans rien lire.
if ($ExecutionContext.SessionState.LanguageMode -ne 'FullLanguage') {
  Write-Output 'PowerShell est en mode restreint sur ce poste : la politique de sécurité n''autorise pas encore ce script.'
  Write-Output 'Rien n''a été lu. Pour le service informatique : autorisez collecte_poste_windows.ps1 (signature avec le certificat'
  Write-Output 'de code de l''entreprise, ou règle AppLocker / WDAC sur son empreinte ou sur C:\Program Files\diagnostic-ia\).'
  Write-Output 'Un script autorisé par la politique s''exécute normalement. Autre possibilité : collecte_poste.py avec Python.'
  exit 3
}
Set-StrictMode -Version 2.0
$ErrorActionPreference = 'Stop'
$LONGUEUR_MAX = 60
# Windows PowerShell 5.1 : sans cela, ConvertTo-Json écrit certains tableaux sous la forme {"value":[…],"Count":n}.
Remove-TypeData -TypeName System.Array -ErrorAction SilentlyContinue

# ---------- utilitaires ----------
function Lire([string]$chemin) { return [System.IO.File]::ReadAllText($chemin, [System.Text.Encoding]::UTF8) }
function Ecrire([string]$chemin, [string]$texte) { [System.IO.File]::WriteAllText($chemin, $texte, (New-Object System.Text.UTF8Encoding $false)) }
function EstFichier([string]$chemin) { return [System.IO.File]::Exists($chemin) }
function Existe([string]$chemin) { return ([System.IO.File]::Exists($chemin) -or [System.IO.Directory]::Exists($chemin)) }
function Trier($liste) {
  $l = New-Object 'System.Collections.Generic.List[string]'
  foreach ($x in @($liste)) { if ($null -ne $x) { $l.Add([string]$x) } }
  $l.Sort([System.StringComparer]::Ordinal)
  return ,($l.ToArray())
}
function Cles($obj) {
  if ($null -eq $obj) { return ,@() }
  if ($obj -is [System.Collections.IDictionary]) { return ,@($obj.Keys | ForEach-Object { [string]$_ }) }
  if ($obj -is [System.Management.Automation.PSCustomObject]) { return ,@($obj.PSObject.Properties | ForEach-Object { $_.Name }) }
  return ,@()
}
function Valeur($obj, [string]$cle) {
  if ($null -eq $obj) { return $null }
  # La virgule empêche PowerShell de « dérouler » un tableau renvoyé (un tableau d'un élément resterait un tableau).
  if ($obj -is [System.Collections.IDictionary]) { if ($obj.Contains($cle)) { return ,$obj[$cle] } else { return $null } }
  if ($obj -is [System.Management.Automation.PSCustomObject]) { $p = $obj.PSObject.Properties[$cle]; if ($p) { return ,$p.Value } }
  return $null
}
# Liste d'éléments, jamais un tableau imbriqué ni $null (une liste vide donne zéro tour de boucle).
function Liste($obj, [string]$cle) {
  $v = Valeur $obj $cle
  $l = New-Object System.Collections.ArrayList
  if ($null -eq $v) { return ,($l.ToArray()) }
  if (EstListe $v) { foreach ($x in $v) { if ($null -ne $x) { [void]$l.Add($x) } } } else { [void]$l.Add($v) }
  return ,($l.ToArray())
}
function EstObjet($x) { return ($x -is [System.Collections.IDictionary]) -or ($x -is [System.Management.Automation.PSCustomObject]) }
function EstListe($x) { return ($x -is [System.Array]) -or ($x -is [System.Collections.IList] -and -not ($x -is [System.Collections.IDictionary])) }
function Utilisateur() {
  foreach ($v in @('LOGNAME', 'USER', 'LNAME', 'USERNAME')) { $x = [Environment]::GetEnvironmentVariable($v); if ($x) { return $x } }
  return ''
}
function NomMachine() { return [System.Net.Dns]::GetHostName() }  # nom local, sans requête réseau

# Points de code (et non unités UTF-16), comme Python.
function PointsDeCode([string]$t) {
  $out = New-Object System.Collections.Generic.List[string]
  $i = 0
  while ($i -lt $t.Length) {
    if ([char]::IsSurrogatePair($t, $i)) { $out.Add($t.Substring($i, 2)); $i += 2 } else { $out.Add($t.Substring($i, 1)); $i += 1 }
  }
  return ,($out.ToArray())
}

# ---------- masquage (identique à la version Python) ----------
$script:Perso = ''
$script:UtilisateurCourant = Utilisateur
function Masquer($texte) {
  $t = [string]$texte
  if ($script:Perso) { $t = $t.Replace($script:Perso, '~') }
  if ($script:UtilisateurCourant.Length -gt 2) { $t = [regex]::Replace($t, [regex]::Escape($script:UtilisateurCourant), '[utilisateur]', 'IgnoreCase') }
  $t = [regex]::Replace($t, '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}', '[courriel]')
  $garde = New-Object System.Text.StringBuilder
  $n = 0
  foreach ($c in (PointsDeCode $t)) {
    if ($c -ne ' ' -and $c.Length -eq 1 -and [regex]::IsMatch($c, '[\p{Cc}\p{Cf}\p{Co}\p{Cn}\p{Zs}\p{Zl}\p{Zp}]')) { continue }
    if ($n -ge $LONGUEUR_MAX) { break }
    [void]$garde.Append($c); $n++
  }
  return $garde.ToString()
}
function CheminAffiche([string]$t) {
  if ($script:Perso -and $t.StartsWith($script:Perso)) { $t = '~' + $t.Substring($script:Perso.Length) }
  return $t.Replace('\', '/')
}

# ---------- lecteur TOML minimal (identique à la version Python) ----------
function ValeurToml([string]$v) {
  $v = $v.Trim()
  if ($v.Length -ge 2 -and $v.StartsWith('"') -and $v.EndsWith('"')) { return $v.Substring(1, $v.Length - 2).Replace('\"', '"').Replace('\\', '\') }
  if ($v.Length -ge 2 -and $v.StartsWith("'") -and $v.EndsWith("'")) { return $v.Substring(1, $v.Length - 2) }
  if ($v -ceq 'true') { return $true }
  if ($v -ceq 'false') { return $false }
  if ($v.StartsWith('[') -and $v.EndsWith(']')) {
    $l = New-Object System.Collections.ArrayList
    foreach ($m in [regex]::Matches($v.Substring(1, $v.Length - 2), '"(?:[^"\\]|\\.)*"|''[^'']*''|[^,\s\]\[]+')) { [void]$l.Add((ValeurToml $m.Value)) }
    return ,($l.ToArray())
  }
  if ($v.StartsWith('{') -and $v.EndsWith('}')) {
    $d = [ordered]@{}
    foreach ($m in [regex]::Matches($v.Substring(1, $v.Length - 2), '([A-Za-z0-9_\-".]+)\s*=\s*("(?:[^"\\]|\\.)*"|''[^'']*''|[^,}]+)')) { $d[$m.Groups[1].Value.Trim('"')] = ValeurToml $m.Groups[2].Value }
    return $d
  }
  return $v
}
function LireToml([string]$texte) {
  $racine = [ordered]@{}; $courant = $racine; $tampon = $null
  foreach ($brute in ($texte -split "\r\n|\r|\n")) {
    $ligne = $brute.Trim()
    if ($null -ne $tampon) {
      $tampon += ' ' + $ligne
      if (([regex]::Matches($tampon, '\[')).Count -le ([regex]::Matches($tampon, '\]')).Count) {
        $i = $tampon.IndexOf('=')
        $courant[$tampon.Substring(0, $i).Trim().Trim('"')] = ValeurToml $tampon.Substring($i + 1)
        $tampon = $null
      }
      continue
    }
    if (-not $ligne -or $ligne.StartsWith('#')) { continue }
    $m = [regex]::Match($ligne, '^\[([^\[\]]+)\]$')
    if ($m.Success) {
      $courant = $racine
      foreach ($p in [regex]::Matches($m.Groups[1].Value, '"[^"]*"|[^.]+')) {
        $cle = $p.Value.Trim().Trim('"')
        if (-not $courant.Contains($cle) -or -not ($courant[$cle] -is [System.Collections.IDictionary])) { $courant[$cle] = [ordered]@{} }
        $courant = $courant[$cle]
      }
      continue
    }
    $i = $ligne.IndexOf('=')
    if ($i -ge 0) {
      $k = $ligne.Substring(0, $i); $v = $ligne.Substring($i + 1).Trim()
      $q = [regex]::Match($v, '^("(?:[^"\\]|\\.)*"|''[^'']*'')')
      if ($q.Success) { $v = $q.Groups[1].Value } else { $v = $v.Split('#')[0].Trim() }
      if ($v.StartsWith('[') -and ([regex]::Matches($v, '\[')).Count -gt ([regex]::Matches($v, '\]')).Count) { $tampon = $ligne; continue }
      $courant[$k.Trim().Trim('"')] = ValeurToml $v
    }
  }
  return $racine
}

# ---------- analyse des serveurs (identique à la version Python) ----------
$DRAPEAUX_SANS_VALEUR = @('-y', '--yes', '-q', '--quiet', '--rm', '-i', '-t', '-it', '--init', 'run', 'dlx', 'exec', 'x', '--from')
$MOTIF_PAQUET = '^[@A-Za-z0-9][A-Za-z0-9._\-/@:=+]{0,80}$'
$MOTIF_SECRET = '(sk-|ghp_|github_pat_|AKIA|AIza|xox[bpa]-|eyJ)|[A-Za-z0-9_\-]{32,}'

function Jetons() {
  $set = @{}
  foreach ($t in $args) {
    if ($null -eq $t) { $t = '' }
    if (EstListe $t) { $t = (@($t) | ForEach-Object { [string]$_ }) -join ' ' }
    foreach ($x in [regex]::Split(([string]$t).ToLowerInvariant(), '[^a-z0-9]+')) { if ($x) { $set[$x] = $true } }
  }
  return $set
}
function NomCommande($valeur) {
  if ($null -eq $valeur -or ([string]$valeur) -eq '') { return $null }
  if (EstListe $valeur) { $valeur = if (@($valeur).Count) { @($valeur)[0] } else { '' } }
  $premier = ([string]$valeur).Trim().Split(' ')[0]
  $base = [regex]::Split($premier, '[\\/]')[-1]
  $r = Masquer $base
  if ($r) { return $r } else { return $null }
}
function PaquetLance($args_) {
  if (-not (EstListe $args_)) { return $null }
  $sauter = $false
  foreach ($a in @($args_)) {
    $a = [string]$a
    if ($sauter) { $sauter = $false; continue }
    if ($DRAPEAUX_SANS_VALEUR -ccontains $a) { continue }
    if ($a.StartsWith('-')) { $sauter = -not $a.Contains('='); continue }
    if ([regex]::IsMatch($a, $MOTIF_PAQUET) -and -not [regex]::IsMatch($a, $MOTIF_SECRET)) { return $a }
    return $null
  }
  return $null
}
function VersionEpinglee([string]$commande, $args_) {
  $paquet = PaquetLance $args_
  if (-not $paquet) { return $false }
  if ($commande -eq 'docker' -or $commande -eq 'podman') {
    if ($paquet.Contains('@sha256:')) { return $true }
    $etiquette = $paquet.Split('/')[-1]
    return ($etiquette.Contains(':') -and -not $etiquette.EndsWith(':latest'))
  }
  $nom = if ($paquet.StartsWith('@')) { $paquet.Substring(1) } else { $paquet }
  return [regex]::IsMatch($nom, '(?:@|==)v?(\d[\w.\-]*)$')
}
function PorteeFichiers($args_) {
  $chemins = @(@($args_) | ForEach-Object { [string]$_ } | Where-Object { $_.StartsWith('/') -or $_.StartsWith('~') -or [regex]::IsMatch($_, '^[A-Za-z]:[\\/]') })
  if (-not $chemins.Count) { return @($null, @()) }
  $portee = 'dossiers'
  foreach ($c in $chemins) {
    $net = $c.TrimEnd('/', '\'); if (-not $net) { $net = '/' }
    if (@('/', '~', '/Users', '/home', 'C:\Users') -ccontains $net -or [regex]::IsMatch($net, '^[A-Za-z]:$')) {
      if ($net -eq '/' -or [regex]::IsMatch($net, '^[A-Za-z]:$')) { $portee = 'disque'; break } else { $portee = 'dossier-personnel' }
    } elseif ($script:Perso -and ((Developper $net @{}).TrimEnd('\') -eq $script:Perso.TrimEnd('\'))) { $portee = 'dossier-personnel' }
  }
  $aff = @($chemins | ForEach-Object { if ($_.StartsWith('~')) { $_ } else { CheminAffiche $_ } } | Select-Object -First 10)
  return @($portee, $aff)
}
function ResumerServeurs($table, $liste) {
  $serveurs = New-Object System.Collections.ArrayList
  if (-not (EstObjet $table)) { return ,($serveurs.ToArray()) }
  $catsDef = [ordered]@{}
  foreach ($k in (Cles $liste.categories_serveurs)) { if (-not $k.StartsWith('_')) { $catsDef[$k] = Liste $liste.categories_serveurs $k } }
  $lanceurs = @($liste.lanceurs)
  $motsFichiers = @($liste.serveurs_fichiers)
  foreach ($nom in (Trier (Cles $table))) {
    $conf = Valeur $table $nom
    if (-not (EstObjet $conf)) { $conf = [ordered]@{} }
    $env_ = Valeur $conf 'env'; if ($null -eq $env_) { $env_ = Valeur $conf 'environment' }
    $entetes = Valeur $conf 'headers'
    $url = ''
    foreach ($u in @('url', 'serverUrl', 'httpUrl')) { $x = Valeur $conf $u; if ($x) { $url = [string]$x; break } }
    $distant = [bool]$url -or (@('http', 'sse', 'streamable-http') -ccontains [string](Valeur $conf 'type'))
    $commande = if ($distant) { $null } else { NomCommande (Valeur $conf 'command') }
    $argsConf = Valeur $conf 'args'; if ($null -eq $argsConf) { $argsConf = @() }
    $mots = Jetons $nom (Valeur $conf 'command') $argsConf (Valeur $conf 'url')
    $cats = @($catsDef.Keys | Where-Object { $c = $_; @($catsDef[$c] | Where-Object { $mots.ContainsKey($_) }).Count -gt 0 })
    if ($distant) { $cats = $cats + @('contenu-externe', 'sortie') | Select-Object -Unique }
    $cats = Trier $cats
    $lanceur = $lanceurs -ccontains ([string]$commande).ToLowerInvariant()
    $pf = @($null, @())
    if (@($motsFichiers | Where-Object { $mots.ContainsKey($_) }).Count -gt 0) { $pf = PorteeFichiers $argsConf }
    $hote = [regex]::Match($url, '^[a-z][a-z0-9+.\-]*://([^/:?#@]+)', 'IgnoreCase')
    $paquet = if ($lanceur) { PaquetLance $argsConf } else { $null }
    # Affectation directe : un tableau d'un seul nom reste un tableau, sans être imbriqué.
    $vars = [object[]]@(); if (EstObjet $env_) { $vars = Trier (@(Cles $env_) | ForEach-Object { Masquer $_ }) }
    $hdrs = [object[]]@(); if (EstObjet $entetes) { $hdrs = Trier (@(Cles $entetes) | ForEach-Object { Masquer $_ }) }
    $o = [ordered]@{
      nom = Masquer $nom
      type = if ($distant) { 'distant' } else { 'local' }
      commande = $commande
      categories = @($cats)
      lanceur = [bool]$lanceur
      version_epinglee = if ($lanceur) { [bool](VersionEpinglee ([string]$commande).ToLowerInvariant() $argsConf) } else { $null }
      paquet = if ($paquet) { Masquer $paquet } else { $null }
      hote = if ($hote.Success) { $hote.Groups[1].Value.ToLowerInvariant() } else { $null }
      portee_fichiers = $pf[0]
      chemins_autorises = @($pf[1])
      variables = $vars
      entetes = $hdrs
    }
    [void]$serveurs.Add($o)
  }
  return ,($serveurs.ToArray())
}

function LireReglages($entree, [string]$chemin) {
  $texte = Lire $chemin
  if ($entree.id -eq 'claude-code-reglages') {
    $perms = Valeur ($texte | ConvertFrom-Json) 'permissions'
    $mode = Valeur $perms 'defaultMode'
    $allow = @((Liste $perms 'allow') | Where-Object { $null -ne $_ } | ForEach-Object { [string]$_ })
    return [ordered]@{
      mode = if (@('default', 'acceptEdits', 'plan', 'bypassPermissions', 'dontAsk') -ccontains $mode) { $mode } elseif ($mode) { 'autre' } else { $null }
      commandes_sans_validation = [bool](@($allow | Where-Object { @('Bash', 'Bash(*)', 'Bash(*:*)') -ccontains $_ }).Count)
    }
  }
  if ($entree.id -eq 'codex-reglages') {
    $d = LireToml $texte
    $ap = $d['approval_policy']; $sb = $d['sandbox_mode']
    return [ordered]@{
      approbation = if (@('untrusted', 'on-failure', 'on-request', 'never') -ccontains $ap) { $ap } elseif ($ap) { 'autre' } else { $null }
      bac_a_sable = if (@('read-only', 'workspace-write', 'danger-full-access') -ccontains $sb) { $sb } elseif ($sb) { 'autre' } else { $null }
    }
  }
  return [ordered]@{}
}

function RegionDepuis($texte) {
  $m = [regex]::Match([string]$texte, '^[a-z]{2,3}[_-]([A-Z]{2})\b')
  if ($m.Success) { return $m.Groups[1].Value } else { return $null }
}

# ---------- collecte ----------
# Comme os.path.normpath de Python : séparateurs \ et doublons retirés, sans résoudre les noms
# courts (RUNNER~1) ni lever d'exception, contrairement à GetFullPath sous .NET Framework.
function Normaliser([string]$p) {
  $p = $p.Replace('/', '\')
  $debut = if ($p.StartsWith('\\')) { '\\' } else { '' }
  $p = $debut + [regex]::Replace($p.Substring($debut.Length), '\\+', '\')
  if ($p.Length -gt 3 -or ($p.Length -gt 1 -and -not $p.EndsWith(':\'))) { $p = $p.TrimEnd('\') }
  return $p
}
function Developper([string]$modele, $rempl) {
  foreach ($k in $rempl.Keys) { $modele = $modele.Replace($k, $rempl[$k]) }
  return Normaliser $modele
}
function CheminsPour($entree, [string]$sys) { return ,([object[]](Liste $entree 'tous') + [object[]](Liste $entree $sys)) }
function CommandeExiste([string]$nom) { return [bool](Get-Command $nom -CommandType Application -ErrorAction SilentlyContinue) }

function Collecter([string]$sys, $liste) {
  $appdata = if ($env:APPDATA) { $env:APPDATA } else { Join-Path $script:Perso 'AppData\Roaming' }
  $localappdata = if ($env:LOCALAPPDATA) { $env:LOCALAPPDATA } else { Join-Path $script:Perso 'AppData\Local' }
  $rempl = [ordered]@{ '{HOME}' = $script:Perso; '{APPDATA}' = $appdata; '{LOCALAPPDATA}' = $localappdata }
  $r = [ordered]@{ format = 'inventaire-poste/1'; systeme = $sys; applications = New-Object System.Collections.ArrayList; commandes = New-Object System.Collections.ArrayList
    configurations = New-Object System.Collections.ArrayList; variables_cles = New-Object System.Collections.ArrayList; elements_regardes = New-Object System.Collections.ArrayList; erreurs = New-Object System.Collections.ArrayList }
  foreach ($app in @($liste.applications)) {
    foreach ($modele in (Liste $app $sys)) {
      if ($null -eq $modele) { continue }
      [void]$r.elements_regardes.Add('application:' + $app.id)
      if (Existe (Developper $modele $rempl)) {
        [void]$r.applications.Add([ordered]@{ id = $app.id; nom = $app.nom; grand_public = [bool](Valeur $app 'grand_public'); modele_local = [bool](Valeur $app 'modele_local') })
        break
      }
    }
  }
  foreach ($cmd in @($liste.commandes)) {
    [void]$r.elements_regardes.Add('commande:' + $cmd.id)
    if (CommandeExiste $cmd.commande) { [void]$r.commandes.Add([ordered]@{ id = $cmd.id; nom = $cmd.nom; modele_local = [bool](Valeur $cmd 'modele_local') }) }
  }
  foreach ($conf in @($liste.configurations)) {
    foreach ($modele in (CheminsPour $conf $sys)) {
      $chemin = Developper $modele $rempl
      [void]$r.elements_regardes.Add('configuration:' + $conf.id)
      if (-not (EstFichier $chemin)) { continue }
      try {
        $texte = Lire $chemin
        if ($conf.format -eq 'toml') {
          $table = (LireToml $texte)['mcp_servers']; if ($null -eq $table) { $table = [ordered]@{} }
        } else {
          $donnees = $texte | ConvertFrom-Json
          $table = [ordered]@{}
          $base = Valeur $donnees $conf.cle
          foreach ($k in (Cles $base)) { $table[$k] = Valeur $base $k }
          if (Valeur $conf 'aussi_dans_projets') {
            $projets = Valeur $donnees 'projects'
            foreach ($p in (Cles $projets)) {
              $projet = Valeur $projets $p
              if (EstObjet $projet) { $t2 = Valeur $projet $conf.cle; foreach ($k in (Cles $t2)) { if (-not $table.Contains($k)) { $table[$k] = Valeur $t2 $k } } }
            }
          }
        }
        $serveurs = ResumerServeurs $table $liste
        $toutes = @{}
        foreach ($s in $serveurs) { foreach ($c in $s.categories) { $toutes[$c] = $true } }
        [void]$r.configurations.Add([ordered]@{ id = $conf.id; outil = $conf.outil; application = (Valeur $conf 'application'); fichier = CheminAffiche $chemin
          serveurs = @($serveurs); nb_serveurs = @($serveurs).Count; nb_distants = @($serveurs | Where-Object { $_.type -eq 'distant' }).Count
          trois_elements = [bool]($toutes.ContainsKey('donnees-privees') -and $toutes.ContainsKey('contenu-externe') -and $toutes.ContainsKey('sortie')) })
      } catch { [void]$r.erreurs.Add([ordered]@{ configuration = $conf.id; erreur = 'illisible' }) }
    }
  }
  $r.reglages_agents = New-Object System.Collections.ArrayList
  foreach ($entree in (Liste $liste 'reglages_agents')) {
    if ($null -eq $entree) { continue }
    foreach ($modele in (CheminsPour $entree $sys)) {
      $chemin = Developper $modele $rempl
      [void]$r.elements_regardes.Add('reglages:' + $entree.id)
      if (-not (EstFichier $chemin)) { continue }
      try {
        $x = LireReglages $entree $chemin
        $x.id = $entree.id; $x.outil = $entree.outil; $x.fichier = CheminAffiche $chemin
        [void]$r.reglages_agents.Add($x)
      } catch { [void]$r.erreurs.Add([ordered]@{ reglages = $entree.id; erreur = 'illisible' }) }
    }
  }
  $nm = CheminAffiche ((NomMachine).Split('.')[0])
  $r.nom_poste = if ($nm) { $nm } else { $null }
  $region = $null; $source = $null
  foreach ($v in @($liste.region.variables)) { $region = RegionDepuis ([Environment]::GetEnvironmentVariable($v)); if ($region) { $source = $v; break } }
  $r.region_systeme = $region; $r.region_source = $source
  [void]$r.elements_regardes.Add('region:' + $(if ($source) { $source } else { 'aucune' }))
  foreach ($nom in @($liste.variables_cles)) { if ([Environment]::GetEnvironmentVariable($nom)) { [void]$r.variables_cles.Add($nom) } }
  $r.elements_regardes = Trier ($r.elements_regardes | Select-Object -Unique)
  return $r
}

function Plan([string]$sys, $liste) {
  $rempl = [ordered]@{ '{HOME}' = $script:Perso; '{APPDATA}' = (Join-Path $script:Perso 'AppData\Roaming'); '{LOCALAPPDATA}' = (Join-Path $script:Perso 'AppData\Local') }
  $l = New-Object System.Collections.ArrayList
  [void]$l.Add('Le collecteur regardera uniquement :'); [void]$l.Add(''); [void]$l.Add('Applications (présence seulement) :')
  foreach ($a in @($liste.applications)) { foreach ($m in (Liste $a $sys)) { if ($m) { [void]$l.Add('  - ' + (CheminAffiche (Developper $m $rempl))) } } }
  [void]$l.Add(''); [void]$l.Add('Commandes (présence dans le PATH) : ' + (@($liste.commandes | ForEach-Object { $_.commande }) -join ', ')); [void]$l.Add('')
  [void]$l.Add('Fichiers de configuration (noms des serveurs MCP et des variables, jamais les valeurs) :')
  foreach ($c in @($liste.configurations)) { foreach ($m in (CheminsPour $c $sys)) { [void]$l.Add('  - ' + (CheminAffiche (Developper $m $rempl))) } }
  [void]$l.Add(''); [void]$l.Add("Variables d'environnement (présence du nom seulement) : " + (@($liste.variables_cles) -join ', '))
  [void]$l.Add(''); [void]$l.Add("Réglages d'agents (seulement ce qu'ils peuvent faire sans demander) :")
  foreach ($e in (Liste $liste 'reglages_agents')) { if ($null -eq $e) { continue }; foreach ($m in (CheminsPour $e $sys)) { [void]$l.Add('  - ' + (CheminAffiche (Developper $m $rempl))) } }
  [void]$l.Add(''); [void]$l.Add("Nom de l'ordinateur (pour l'en-tête du rapport local).")
  [void]$l.Add(''); [void]$l.Add('Pays proposé (à confirmer) : variables ' + (@($liste.region.variables) -join ', '))
  [void]$l.Add(''); [void]$l.Add('Jamais lus : profils de navigateur, historiques, mots de passe, valeurs des clés, autres dossiers.')
  return ($l -join "`n")
}

# ---------- identifiant pseudonymisé : HMAC-SHA256 (identique à la version Python) ----------
function IdentifiantPoste([string]$cle, [string]$machine, [string]$utilisateur) {
  $court = $machine.Split('.')[0]
  $message = ($court + "`n" + $utilisateur).ToLowerInvariant()
  $h = New-Object System.Security.Cryptography.HMACSHA256 (, [System.Text.Encoding]::UTF8.GetBytes($cle))
  $octets = $h.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($message))
  return 'P-' + ((($octets | ForEach-Object { $_.ToString('x2') }) -join '').Substring(0, 12))
}

# Étiquette de service (groupe de déploiement) : même règle que etiquette_service() de collecte_poste.py.
function EtiquetteService($texte) {
  if ($null -eq $texte) { return $null }
  $e = (([string]$texte).Trim() -split '\s+') -join ' '
  if (-not $e) { return $null }
  if ($e.Length -gt 60 -or $e -notmatch "^[\p{L}\p{N}\p{M}_ .&'()/-]+$") { return $false }
  return $e
}

# ---------- point d'entrée ----------
$argv = @($args)
$a = @{ plan = $false }
$noms = @{ '--sortie' = 'sortie'; '--parc' = 'parc'; '--cle-parc' = 'cle'; '--service' = 'service'; '--home' = 'home'; '--systeme' = 'systeme' }
for ($i = 0; $i -lt $argv.Count; $i++) {
  $o = [string]$argv[$i]
  if ($o -ceq '--plan') { $a.plan = $true }
  elseif ($o -ceq '--guide') { $a.guide = $true }
  elseif ($o -ceq '--identifiant-pour' -and $i + 2 -lt $argv.Count) { $a.idMachine = [string]$argv[$i + 1]; $a.idUtilisateur = [string]$argv[$i + 2]; $i += 2 }
  elseif ($noms.ContainsKey($o) -and $i + 1 -lt $argv.Count) { $a[$noms[$o]] = [string]$argv[$i + 1]; $i++ }
  else { [Console]::Error.WriteLine('Option inconnue : ' + $o); exit 2 }
}
$cle = if ($a.ContainsKey('cle')) { $a.cle } else { $env:DIAG_IA_CLE_PARC }
if ($a.ContainsKey('idMachine')) {
  if (-not $cle) { [Console]::Error.WriteLine('Clé de parc requise (--cle-parc ou DIAG_IA_CLE_PARC).'); exit 2 }
  Write-Output (IdentifiantPoste $cle $a.idMachine $a.idUtilisateur)
  exit 0
}
$service = EtiquetteService $(if ($a.ContainsKey('service')) { $a.service } else { $env:DIAG_IA_SERVICE })
if ($service -is [bool]) { [Console]::Error.WriteLine("Étiquette de service refusée : 60 caractères au plus, lettres, chiffres, espaces et . & ' ( ) / - _ seulement."); exit 2 }
$script:Perso = if ($a.ContainsKey('home')) { Normaliser $a.home } else { $env:USERPROFILE.TrimEnd('\') }
$sys = if ($a.ContainsKey('systeme')) { $a.systeme } else { 'windows' }
$liste = Lire (Join-Path $PSScriptRoot 'chemins-poste.json') | ConvertFrom-Json
if ($a.plan) { Write-Output (Plan $sys $liste); exit 0 }
# Mode guidé (lanceur « Lancer la revue - Windows.cmd ») : montre ce qui sera regardé, demande
# l'accord, écrit inventaire.json à côté du script, puis ouvre la page et le dossier.
if ($a.ContainsKey('guide')) {
  Write-Output 'REVUE LOCALE DES RISQUES DE L''IA — rien n''est envoyé, rien n''est modifié.'
  Write-Output ''
  Write-Output (Plan $sys $liste)
  Write-Output ''
  $rep = Read-Host 'Lancer la revue de ce poste ? (O/N)'
  if ($rep -notmatch '^\s*[oOyY]') { Write-Output 'Revue annulée. Rien n''a été lu.'; exit 0 }
  $a.sortie = Join-Path $PSScriptRoot 'inventaire.json'
}
$inv = Collecter $sys $liste
if ($service) { $inv.service = $service }
$sortie = if ($a.ContainsKey('sortie')) { $a.sortie } else { $null }
if ($a.ContainsKey('parc')) {
  if (-not $cle -or $cle.Length -lt 16) { [Console]::Error.WriteLine("Mode parc : une clé d'au moins 16 caractères est requise (--cle-parc ou DIAG_IA_CLE_PARC)."); exit 2 }
  $inv.id_poste = IdentifiantPoste $cle (NomMachine) $script:UtilisateurCourant
  $inv.nom_poste = $null
  $inv.mode = 'parc'
  $sortie = Join-Path $a.parc ('inventaire-' + $inv.id_poste + '.json')
}
$texte = ConvertTo-Json -InputObject $inv -Depth 12
if ($sortie) { Ecrire $sortie ($texte + "`n"); Write-Output ('Inventaire écrit : ' + $sortie) } else { Write-Output $texte }
if ($a.ContainsKey('guide')) {
  $page = Join-Path $PSScriptRoot 'diagnostic.html'
  if (EstFichier $page) {
    # Page de résultats prête : diagnostic.html avec l'inventaire intégré (donnée JSON, jamais exécutée).
    $revue = Join-Path $PSScriptRoot 'revue.html'
    Ecrire $revue ((Lire $page) + '<script type="application/json" id="inventaire-integre">' + $texte.Replace('</', '<\/') + "</script>`n")
    Write-Output ''
    Write-Output 'Revue terminée : vos résultats s''ouvrent dans le navigateur (revue.html).'
    Invoke-Item -LiteralPath $revue
  } else { Invoke-Item -LiteralPath $PSScriptRoot }
}
exit 0
