using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Text.RegularExpressions;
using System.Windows.Forms;

class Atlas {
    static bool zh = System.Globalization.CultureInfo.CurrentUICulture.Name.StartsWith("zh");
    static string T(string cn,string en) { return zh ? cn : en; }
    static bool Verified(string root) {
        var files=new System.Collections.Generic.Dictionary<string,string>(StringComparer.OrdinalIgnoreCase);
        using(var reader=new StreamReader(typeof(Atlas).Assembly.GetManifestResourceStream("manifest"))){
            string line;
            while((line=reader.ReadLine())!=null) files.Add(Path.Combine(root,line.Substring(65).Replace('/','\\')),line.Substring(0,64));
        }
        var dirs=new System.Collections.Generic.Stack<string>();
        dirs.Push(root);
        using(var hash=System.Security.Cryptography.SHA256.Create()){
            while(dirs.Count>0){
                string folder=dirs.Pop();
                if((File.GetAttributes(folder)&FileAttributes.ReparsePoint)!=0)return false;
                foreach(string dir in Directory.GetDirectories(folder))dirs.Push(dir);
                foreach(string name in Directory.GetFiles(folder)){
                    if(String.Equals(name,Application.ExecutablePath,StringComparison.OrdinalIgnoreCase))continue;
                    if(!files.ContainsKey(name)||(File.GetAttributes(name)&FileAttributes.ReparsePoint)!=0)return false;
                    using(var input=File.OpenRead(name)){
                        if(BitConverter.ToString(hash.ComputeHash(input)).Replace("-","")!=files[name])return false;
                    }
                    files.Remove(name);
                }
            }
        }
        return files.Count==0;
    }
    [STAThread]
    static int Main(string[] args) {
        bool check = args.Length == 1 && args[0] == "--check";
        string root = AppDomain.CurrentDomain.BaseDirectory;
        string sys = Environment.SystemDirectory;
        Application.EnableVisualStyles();
        using (Sky box = new Sky()) {
            try {
                string drive = Path.GetPathRoot(root).ToUpperInvariant();
                if (drive == @"C:\" || drive == Path.GetPathRoot(sys).ToUpperInvariant()
                    || new DriveInfo(drive).DriveType != DriveType.Fixed) throw new IOException();
                if (!check) box.Show();
                if(!Verified(root)){
                    if(!check)MessageBox.Show(T("文件缺失或已更改，已停止。请核对原始压缩包。","Files changed or missing. Check the original ZIP."),"AI Atlas");
                    return 3;
                }
                var p = new ProcessStartInfo(Path.Combine(root,@"runtime\python.exe"),"-I -B -S portable.py");
                p.WorkingDirectory=root;
                p.UseShellExecute=false;
                p.CreateNoWindow=true;
                p.RedirectStandardOutput=true;
                p.EnvironmentVariables["PATH"]=sys;
                p.EnvironmentVariables["TEMP"]=p.EnvironmentVariables["TMP"]=root;
                string[] lines;
                using (var job=Process.Start(p)) {
                    while (!job.WaitForExit(25)) Application.DoEvents();
                    lines=job.StandardOutput.ReadToEnd().Trim().Split(new[]{'\r','\n'},StringSplitOptions.RemoveEmptyEntries);
                    if(job.ExitCode!=0 || lines.Length!=2 || (lines[0]!="READY" && lines[0]!="READY_PARTIAL")
                       || !Regex.IsMatch(lines[1],@"^AI-Atlas-Private-[0-9a-f]{20}$")) throw new IOException();
                }
                string file=Path.GetFullPath(Path.Combine(root,"..",lines[1],"AI-Atlas-2026.html"));
                if(!File.Exists(file)) throw new IOException();
                bool partial=lines[0]=="READY_PARTIAL";
                if(!check)box.Reveal(file,partial);
                return partial?2:0;
            } catch {
                if(!check) MessageBox.Show(T("未能完成。请把 ZIP 完整解压到非 C、非系统盘的本地私有可写目录，避开云同步目录，并确认本机有可读记录。",
                   "Could not finish. Extract the entire ZIP to a private writable local folder outside C, the system drive and sync folders. Check for readable histories."),"AI Atlas");
                return 1;
            }
        }
    }
}
