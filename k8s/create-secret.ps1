$ErrorActionPreference = "Stop"
$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$envFile = Join-Path $root ".env"
if (-not (Test-Path -LiteralPath $envFile)) { throw "Missing local .env; copy .env.example and set credentials first." }
$values = @{}
Get-Content -LiteralPath $envFile | ForEach-Object {
  if ($_ -match "^\s*([^#=]+)=(.*)$") { $values[$matches[1].Trim()] = $matches[2] }
}
foreach ($required in @("POSTGRES_USER", "POSTGRES_PASSWORD", "POSTGRES_DB")) {
  if (-not $values.ContainsKey($required) -or [string]::IsNullOrWhiteSpace($values[$required])) { throw "Missing $required in .env." }
}
$dbUrl = "postgres://$($values["POSTGRES_USER"]):$($values["POSTGRES_PASSWORD"])@postgres:5432/$($values["POSTGRES_DB"])"
$argsList = @(
  "create", "secret", "generic", "student-manager-db", "--namespace", "student-manager",
  "--from-literal=POSTGRES_USER=$($values["POSTGRES_USER"])",
  "--from-literal=POSTGRES_PASSWORD=$($values["POSTGRES_PASSWORD"])",
  "--from-literal=POSTGRES_DB=$($values["POSTGRES_DB"])",
  "--from-literal=DATABASE_URL=$dbUrl",
  "--dry-run=client", "-o", "yaml"
)
& kubectl @argsList | & kubectl apply -f -
if ($LASTEXITCODE -ne 0) { throw "Could not update Kubernetes Secret." }
