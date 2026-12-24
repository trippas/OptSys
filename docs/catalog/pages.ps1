# Draws the pages of the PDF as PNG, to review them (Windows has the renderer built in): pages.ps1 <full path of the pdf> <output folder> [width]
param($pdf,$out,$w=1100)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime];$null=[Windows.Data.Pdf.PdfDocument,Windows.Data.Pdf,ContentType=WindowsRuntime];$null=[Windows.Storage.Streams.InMemoryRandomAccessStream,Windows.Storage.Streams,ContentType=WindowsRuntime]
$m=[System.WindowsRuntimeSystemExtensions].GetMethods()
$gen=($m|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'})[0]
$act=($m|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction'})[0]
function Wait-Op($o,$t){$k=$gen.MakeGenericMethod($t).Invoke($null,@($o));$k.Wait();$k.Result}
$f=Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($pdf)) ([Windows.Storage.StorageFile])
$d=Wait-Op ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($f)) ([Windows.Data.Pdf.PdfDocument])
"pages $($d.PageCount)"
New-Item -ItemType Directory -Force $out|Out-Null
for($i=0;$i -lt $d.PageCount;$i++){$p=$d.GetPage($i);$s=New-Object Windows.Storage.Streams.InMemoryRandomAccessStream;$o=New-Object Windows.Data.Pdf.PdfPageRenderOptions;$o.DestinationWidth=$w
$act.Invoke($null,@($p.RenderToStreamAsync($s,$o))).Wait();$n=[System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($s);$fs=[IO.File]::Create("$out\p$('{0:d2}' -f ($i+1)).png");$n.CopyTo($fs);$fs.Close();$p.Dispose()}
