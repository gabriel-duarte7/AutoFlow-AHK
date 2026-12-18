using System;
using System.Diagnostics;
using System.IO;
using System.Windows.Forms;

class AutoFlowLauncher
{
    [STAThread]
    static void Main(string[] args)
    {
        string baseDir = AppDomain.CurrentDomain.BaseDirectory;
        string scriptPath = Path.Combine(baseDir, "autoflow_app.py");

        if (!File.Exists(scriptPath))
        {
            MessageBox.Show(
                "Arquivo 'autoflow_app.py' não encontrado na pasta:\n" + baseDir,
                "AutoFlow AHK",
                MessageBoxButtons.OK,
                MessageBoxIcon.Error
            );
            return;
        }

        string pythonw = EncontrarPythonw(baseDir);
        if (string.IsNullOrEmpty(pythonw))
        {
            MessageBox.Show(
                "Python (pythonw.exe) não encontrado no sistema.\nVerifique se o Python está instalado no PATH.",
                "AutoFlow AHK",
                MessageBoxButtons.OK,
                MessageBoxIcon.Error
            );
            return;
        }

        ProcessStartInfo psi = new ProcessStartInfo();
        psi.FileName = pythonw;
        psi.Arguments = "\"" + scriptPath + "\"";
        psi.WorkingDirectory = baseDir;
        psi.UseShellExecute = false;
        psi.CreateNoWindow = true;

        try
        {
            Process.Start(psi);
        }
        catch (Exception ex)
        {
            MessageBox.Show(
                "Erro ao iniciar o AutoFlow AHK:\n" + ex.Message,
                "AutoFlow AHK",
                MessageBoxButtons.OK,
                MessageBoxIcon.Error
            );
        }
    }

    static string EncontrarPythonw(string baseDir)
    {
        string[] locais = new string[]
        {
            Path.Combine(baseDir, "venv\\Scripts\\pythonw.exe"),
            Path.Combine(baseDir, ".venv\\Scripts\\pythonw.exe"),
            Path.Combine(baseDir, "python\\pythonw.exe")
        };

        for (int i = 0; i < locais.Length; i++)
        {
            if (File.Exists(locais[i]))
                return locais[i];
        }

        string pathEnv = Environment.GetEnvironmentVariable("PATH") ?? "";
        string[] dirs = pathEnv.Split(';');
        for (int i = 0; i < dirs.Length; i++)
        {
            string d = dirs[i].Trim().Trim('"');
            if (string.IsNullOrEmpty(d)) continue;
            string pw = Path.Combine(d, "pythonw.exe");
            if (File.Exists(pw)) return pw;
        }

        string localApp = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        string programsPython = Path.Combine(localApp, "Programs\\Python");
        if (Directory.Exists(programsPython))
        {
            string[] encontrados = Directory.GetFiles(programsPython, "pythonw.exe", SearchOption.AllDirectories);
            if (encontrados.Length > 0) return encontrados[0];
        }

        return null;
    }
}