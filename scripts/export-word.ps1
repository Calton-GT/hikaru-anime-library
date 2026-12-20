param([string]$InputDocx,[string]$OutputPdf,[switch]$Update)
$word=New-Object -ComObject Word.Application
$word.Visible=$false
$word.DisplayAlerts=0
try {
 $doc=$word.Documents.Open($InputDocx,$false,(-not $Update))
 if($Update){$doc.Fields.Update()|Out-Null;foreach($toc in $doc.TablesOfContents){$toc.Update()};$doc.Save()}
 $doc.ExportAsFixedFormat($OutputPdf,17)
 Write-Output "PAGES: $($doc.ComputeStatistics(2))"
 $doc.Close(0)
} finally {$word.Quit();[System.Runtime.InteropServices.Marshal]::ReleaseComObject($word)|Out-Null}
