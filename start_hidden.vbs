Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
appRoot = fso.GetParentFolderName(WScript.ScriptFullName)
cmdLine = "cmd.exe /c """ & appRoot & "\start_local.bat"""

shell.Run cmdLine, 0, False

Set xmlhttp = CreateObject("MSXML2.ServerXMLHTTP.6.0")
For i = 1 To 30
    On Error Resume Next
    xmlhttp.Open "GET", "http://127.0.0.1:8000/health", False
    xmlhttp.Send
    If Err.Number = 0 And xmlhttp.Status = 200 Then
        shell.Run "http://127.0.0.1:8000", 1, False
        WScript.Quit 0
    End If
    Err.Clear
    WScript.Sleep 1000
Next

WScript.Quit 0
