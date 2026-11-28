# Renders page 1 of a PDF to a PNG with Windows.Data.Pdf, which is part of Windows 10 and 11.
# Used by make-cert-thumbs.mjs. Both paths must be absolute, with backslashes.
param([string]$Source, [string]$Target, [int]$Width = 1200)
$ErrorActionPreference = 'Stop'

Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Data.Pdf.PdfDocument, Windows.Data.Pdf, ContentType = WindowsRuntime]

$extensions = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 }
$asTaskResult = $extensions | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
$asTaskAction = $extensions | Where-Object { $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction' } | Select-Object -First 1

function Wait-Operation($Operation, [Type]$ResultType) {
  $task = $asTaskResult.MakeGenericMethod($ResultType).Invoke($null, @($Operation))
  $task.GetAwaiter().GetResult()
}

$file = Wait-Operation ([Windows.Storage.StorageFile]::GetFileFromPathAsync($Source)) ([Windows.Storage.StorageFile])
$document = Wait-Operation ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($file)) ([Windows.Data.Pdf.PdfDocument])
$page = $document.GetPage(0)
$options = New-Object Windows.Data.Pdf.PdfPageRenderOptions
$options.DestinationWidth = $Width
$stream = New-Object Windows.Storage.Streams.InMemoryRandomAccessStream
$null = $asTaskAction.Invoke($null, @($page.RenderToStreamAsync($stream, $options))).GetAwaiter().GetResult()

$reader = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($stream.GetInputStreamAt(0))
$output = [System.IO.File]::Create($Target)
try { $reader.CopyTo($output) } finally { $output.Dispose(); $reader.Dispose(); $page.Dispose(); $stream.Dispose() }
