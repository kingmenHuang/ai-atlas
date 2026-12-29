using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Windows.Forms;
using System.Diagnostics;
using System.IO;

class Sky : Form {
    Stopwatch clock=Stopwatch.StartNew();
    Timer timer=new Timer {Interval=33};
    Bitmap planet=World(540), sky=new Bitmap(800,500);
    bool done,partial;
    string file;
    double start;
    static bool zh=System.Globalization.CultureInfo.CurrentUICulture.Name.StartsWith("zh");
    string T(string a,string b){return zh?a:b;}
    static Color C(string s){return ColorTranslator.FromHtml("#"+s);}
    static void Glow(Graphics g,float x,float y,float size,Color color){
        using(var path=new GraphicsPath()){
            path.AddEllipse(x-size,y-size,size*2,size*2);
            using(var brush=new PathGradientBrush(path)){
                brush.CenterColor=color;brush.SurroundColors=new[]{Color.FromArgb(0,color)};
                g.FillPath(brush,path);
            }
        }
    }
    static int Byte(double n){return (int)Math.Min(255,Math.Max(0,n));}
    public static Bitmap World(int n){
        Bitmap b=new Bitmap(n,n);
        var rnd=new Random(28);
        for(int j=0;j<n;j++)for(int i=0;i<n;i++){
            double x=(i-n*.5)/(n*.287),y=(j-n*.5)/(n*.287);
            double r=x*x+y*y,z=Math.Sqrt(Math.Max(0,1-r));
            double u=.927*x-.375*y,v=.375*x+.927*y;
            double d=Math.Sqrt(u*u+v*v*16);
            double a=0,l=0,m=0,h=0;
            if(r<=1){
                double t=v+.032*Math.Sin(8*u+5*z+2*Math.Sin(v*8))+.011*Math.Sin(22*u+3*z+v*18);
                double f=.5+.22*Math.Sin(21*t)+.1*Math.Cos(57*t)+.085*Math.Sin(135*t)+rnd.NextDouble()*.085;
                double light=Math.Pow(Math.Max(0,-.66*x-.63*y+.29*z),1.4),rim=Math.Pow(1-z,3);
                double ice=Math.Max(0,-v+.1);
                l=10+light*(25+160*f)+rim*145;
                m=10+light*(18+190*ice+68*f)+rim*205;
                h=42+light*(115+180*f)+rim*255;
                a=255;
            }
            if(d>1.11 && d<1.79 && (r>1 || v>0)){
                double q=Math.Pow(Math.Abs(Math.Sin(d*72)),8);
                double value=(.35+.38*rnd.NextDouble()+.3*q+.17*Math.Sin(d*30))*(d>1.59&&d<1.64?.15:1);
                if(d>1.74||d<1.14)value*=.46;
                double k=Math.Min(1,value);
                if(d>1.39&&d<1.414) k=1;
                l=l*(1-k)+k*(187+55*u);m=m*(1-k)+k*(187-40*u);h=h*(1-k)+k*255;
                a=Math.Max(a,255*Math.Min(1,k*1.55));
            }
            if(a>0)b.SetPixel(i,j,Color.FromArgb(Byte(a),Byte(l),Byte(m),Byte(h)));
        }
        return b;
    }
    public Sky(){
        DoubleBuffered=true;ClientSize=new Size(800,500);StartPosition=FormStartPosition.CenterScreen;
        FormBorderStyle=FormBorderStyle.FixedSingle;MaximizeBox=false;Text="AI Atlas   /   2026";
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        using(var g=Graphics.FromImage(sky)){
            g.Clear(C("05071a"));Glow(g,580,255,350,Color.FromArgb(143,C("3533af")));
            Glow(g,490,150,204,Color.FromArgb(85,C("008fd8")));
            Glow(g,678,354,185,Color.FromArgb(76,C("8d36c4")));
            Random r=new Random(99);
            for(int i=0;i<1800;i++){
                int x=r.Next(800),y=r.Next(500);
                float s=i%43==0?2:1;
                using(var b=new SolidBrush(Color.FromArgb(r.Next(18,x<350?75:185),C("b6dfff"))))g.FillEllipse(b,x,y,s,s);
            }
        }
        timer.Tick+=(o,e)=>Invalidate();timer.Start();
    }
    protected override void Dispose(bool disposing){
        if(disposing){timer.Dispose();sky.Dispose();planet.Dispose();}base.Dispose(disposing);
    }
    void LabelAt(Graphics g,string text,int x,int y,int size,string hex,bool bold=false){
        using(var f=new Font("Microsoft YaHei UI",size,bold?FontStyle.Bold:FontStyle.Regular,GraphicsUnit.Pixel))
        using(var b=new SolidBrush(C(hex)))g.DrawString(text,f,b,x,y);
    }
    void Frame(Graphics g,double t){
        g.TextRenderingHint=System.Drawing.Text.TextRenderingHint.AntiAliasGridFit;g.SmoothingMode=SmoothingMode.AntiAlias;g.InterpolationMode=InterpolationMode.HighQualityBicubic;
        g.DrawImageUnscaled(sky,0,0);
        double reveal=done?Math.Min(1,(t-start)/1.15):0;
        float w=(float)(395+45*Math.Sin(t*.85)*.15+69*reveal);
        float x=569,y=242+(float)Math.Sin(t*.85)*5;
        using(var p=new Pen(Color.FromArgb(55,C("80beff")))){
            for(int i=0;i<3;i++)g.DrawEllipse(p,x-184-i*26,y-184-i*26,368+i*52,368+i*52);
        }
        g.DrawImage(planet,x-w/2,y-w/2,w,w);
        for(int i=0;i<76;i++){
            double angle=t*(.18+i%7*.04)+i*17.3;
            double dist=159+i%24*2.7;
            float px=x+(float)(Math.Cos(angle)*dist),py=y+(float)(Math.Sin(angle)*dist);
            float s=(float)(1+.85*Math.Sin(t*2+i));
            if(i%13==0){Glow(g,px,py,16,Color.FromArgb(160,C("75eaff")));s=2.6f;}
            g.FillEllipse(Brushes.White,px-s/2,py-s/2,s,s);
        }
        if(done&&reveal<1)using(var p=new Pen(Color.FromArgb((int)(200*(1-reveal)),C("b8ffff")),2))
            g.DrawEllipse(p,x-230*(float)reveal,y-230*(float)reveal,460*(float)reveal,460*(float)reveal);
        LabelAt(g,"A I   A T L A S     /     2 0 2 6",43,37,14,"a5e9ff",true);
        LabelAt(g,done?"01   /   FIRST LIGHT":"00   /   IN ORBIT",44,129,13,"a4a1ff",true);
        LabelAt(g,done?T("你的星球","Your planet"):T("正在点亮","Mapping"),39,159,42,"faf8ff",true);
        LabelAt(g,done?T("已诞生","is ready"):T("这一年的星光","your year"),39,216,42,"93ddff",true);
        LabelAt(g,done?(partial?T("部分记录未能读取","Some records could not be read"):T("年报已保存在本机","Report saved on this device")):T("正在本地汇总多账号记录","Reading local AI histories"),44,289,16,"bec6e5");
        if(done){
            using(var b=new LinearGradientBrush(new Rectangle(47,348,175,46),C("8ce7ff"),C("c6b2ff"),0f))g.FillRectangle(b,47,348,175,46);
            LabelAt(g,T("打开年报    ↗","View report    ↗"),68,359,16,"101331",true);
            LabelAt(g,T("所在文件夹","Folder"),244,361,14,"d0dfff");
        } else {
            g.FillRectangle(Brushes.MidnightBlue,47,364,250,3);
            g.FillRectangle(Brushes.LightCyan,47+(float)(95+95*Math.Sin(t*2)),364,60,3);
        }
        LabelAt(g,T("仅在本机处理    /    请勿分享完整年报","LOCAL ONLY    /    Keep the full report private"),44,449,13,"91a3c9");
    }
    protected override void OnPaint(PaintEventArgs e){Frame(e.Graphics,clock.Elapsed.TotalSeconds);}
    protected override void OnFormClosing(FormClosingEventArgs e){if(!done&&e.CloseReason==CloseReason.UserClosing)e.Cancel=true;base.OnFormClosing(e);}
    protected override void OnMouseMove(MouseEventArgs e){Cursor=done&&e.Y>=348&&e.Y<=394&&e.X>=47&&e.X<330?Cursors.Hand:Cursors.Default;}
    protected override void OnMouseClick(MouseEventArgs e){
        if(!done||e.Y<348||e.Y>394)return;
        try{
            if(e.X>=47&&e.X<=222)Process.Start(new ProcessStartInfo(file){UseShellExecute=true});
            if(e.X>=240&&e.X<330)Process.Start(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Windows),"explorer.exe"),"/select,\""+file+"\"");
        }catch{MessageBox.Show(file);}
    }
    public void Reveal(string path,bool missing){
        file=path;partial=missing;done=true;start=clock.Elapsed.TotalSeconds;
        Text="AI Atlas";Application.Run(new ApplicationContext(this));
    }
    public void Preview(){
        zh=true;
        for(int i=0;i<2;i++){
            done=i==1;
            using(var b=new Bitmap(800,500))using(var g=Graphics.FromImage(b)){
                Frame(g,2+i);b.Save("preview"+i+".png",System.Drawing.Imaging.ImageFormat.Png);
            }
        }
    }
}