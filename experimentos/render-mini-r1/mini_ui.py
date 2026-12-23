"""Mini Render compact graphical front end."""
import argparse,io,json,sys,tkinter as tk
from tkinter import filedialog,ttk,messagebox
from pathlib import Path
from PIL import Image,ImageTk
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"render-core-r1"))
from render_core import MiniRenderer,atomic
class MiniUI(tk.Tk):
    def __init__(self,renderer,cache):
        super().__init__();self.title("Mini Render R1");self.geometry("520x560");self.configure(bg="#102637");self.r=MiniRenderer(renderer,cache);self.scene=None;self.proof=None;self.last=None
        icon=Path(__file__).with_name("mini.ico")
        if icon.is_file():self.iconbitmap(str(icon))
        tk.Label(self,text="MINI RENDER",font=("Segoe UI",18,"bold"),bg="#102637",fg="#78e5dc").pack(pady=8)
        row=tk.Frame(self);row.pack(fill="x")
        ttk.Button(row,text="Cena",command=lambda:self.pick(False)).pack(side="left")
        ttk.Button(row,text="Prova",command=lambda:self.pick(True)).pack(side="left")
        ttk.Button(row,text="Render",command=self.render).pack(side="left")
        ttk.Button(row,text="Salvar PNG",command=self.save).pack(side="left")
        self.status=tk.StringVar(value="Selecione a cena propria. Prova opcional.")
        self.label=tk.Label(self,bg="#0c1c28",fg="#d7edf3",text="Nenhum render");self.label.pack(fill="both",expand=True,padx=6,pady=6)
        tk.Label(self,textvariable=self.status,bg="#102637",fg="#8ad6dd",wraplength=480).pack(pady=6)
    def pick(self,proof):
        p=filedialog.askopenfilename(filetypes=[("JSON","*.json")])
        if not p:return
        try:
            if proof:self.proof=json.loads(Path(p).read_text(encoding="utf-8"))
            else:self.scene=json.loads(Path(p).read_text(encoding="utf-8"));self.proof=None
            self.status.set("Arquivo carregado")
        except Exception as e:messagebox.showerror("Erro",str(e))
    def render(self):
        try:
            b,m=self.r.render(self.scene,{"size":384,"angle":-18},self.proof);self.last=(b,m);im=Image.open(io.BytesIO(b));self.photo=ImageTk.PhotoImage(im);self.label.configure(image=self.photo,text="");self.status.set(f"{m['status']} | {m['ms']:.2f} ms")
        except Exception as e:messagebox.showerror("Erro",str(e))
    def save(self):
        if self.last:
            p=filedialog.asksaveasfilename(defaultextension=".png")
            if p:atomic(Path(p),self.last[0])
def main():
    p=argparse.ArgumentParser();p.add_argument("--renderer",required=True);p.add_argument("--cache",required=True);p.add_argument("--selftest",action="store_true");p.add_argument("--scene");p.add_argument("--proof");a=p.parse_args()
    app=MiniUI(a.renderer,a.cache)
    if a.selftest:
        app.withdraw();app.scene=json.loads(Path(a.scene).read_text());app.proof=json.loads(Path(a.proof).read_text());app.render();assert app.last and app.last[1]["status"] in ("miss","hit");app.render();assert app.last[1]["status"]=="hit" and app.label.cget("image");app.proof=None;app.render();assert app.last[1]["status"]=="bypass-unapproved";print("PASS mini preview hit / denied bypass");app.destroy()
    else:app.mainloop()
if __name__=="__main__":main()
