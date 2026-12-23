"""Render Studio - local serial operator UI, no automatic installation or networks."""
import argparse, json, sys, tkinter as tk
from tkinter import ttk, filedialog, messagebox
from pathlib import Path
from PIL import Image, ImageTk
import io
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"render-core-r1"))
from render_core import MiniRenderer,atomic
class Studio(tk.Tk):
    def __init__(self,renderer,cache):
        super().__init__();self.title("Render Studio R1 | candidato local");self.geometry("1050x680");self.r=MiniRenderer(renderer,cache);self.scene=None;self.proof=None;self.last=None;self.jobs=[]
        self.configure(bg="#102537");
        icon=Path(__file__).with_name("studio.ico")
        if icon.is_file():self.iconbitmap(str(icon));self.columnconfigure(1,weight=1);self.rowconfigure(1,weight=1)
        tk.Label(self,text="RENDER STUDIO | fila e cache aprovado",bg="#173e54",fg="#82e6ed",font=("Segoe UI",18,"bold")).grid(row=0,column=0,columnspan=2,sticky="ew",padx=6,pady=6)
        left=tk.Frame(self,bg="#193347");left.grid(row=1,column=0,sticky="ns",padx=6,pady=6)
        for text,fn in [("Escolher cena JSON",self.load_scene),("Escolher prova geometrica JSON",self.load_proof),("Adicionar render a fila",self.add_job),("Executar proximo",self.run_job),("Render imediato",self.render),("Invalidar ultimo",self.invalidate),("Restaurar cache",self.rollback),("Salvar PNG",self.save)]:
            ttk.Button(left,text=text,command=fn).pack(fill="x",pady=4,padx=7)
        self.size=tk.StringVar(value="512");self.angle=tk.StringVar(value="0")
        for label,v in [("Resolucao (128-768)",self.size),("Angulo",self.angle)]:
            tk.Label(left,text=label,bg="#193347",fg="#e1f0f6").pack();ttk.Entry(left,textvariable=v).pack(padx=7)
        self.info=tk.StringVar(value="Nenhuma cena. Backend PLAYER CPU.")
        tk.Label(left,textvariable=self.info,bg="#193347",fg="#98d5e0",wraplength=250,justify="left").pack(pady=10,padx=7)
        self.preview=tk.Label(self,text="Carregue uma cena propria",bg="#0b1c2a",fg="#d5e9ef");self.preview.grid(row=1,column=1,sticky="nsew",padx=6,pady=6)
    def load_scene(self):
        p=filedialog.askopenfilename(filetypes=[("JSON","*.json")])
        if p:self.scene=json.loads(Path(p).read_text(encoding="utf-8"));self.info.set("Cena carregada. Prova deve corresponder.");self.proof=None
    def load_proof(self):
        p=filedialog.askopenfilename(filetypes=[("JSON","*.json")])
        if p:self.proof=json.loads(Path(p).read_text(encoding="utf-8"));self.info.set("Prova carregada; sera verificada no render.")
    def params(self):return {"size":int(self.size.get()),"angle":float(self.angle.get())}
    def snapshot(self):
        if self.scene is None:raise ValueError("Carregue cena")
        return self.scene,self.params(),self.proof
    def add_job(self):
        try:self.jobs.append(self.snapshot());self.info.set(f"Fila: {len(self.jobs)}")
        except Exception as e:messagebox.showerror("Erro",str(e))
    def run_job(self):
        if self.jobs:self.do_render(self.jobs.pop(0))
    def render(self):
        try:self.do_render(self.snapshot())
        except Exception as e:messagebox.showerror("Erro",str(e))
    def do_render(self,j):
        try:
            b,m=self.r.render(*j);self.last=(j,b,m);im=Image.open(io.BytesIO(b));im.thumbnail((740,580));self.photo=ImageTk.PhotoImage(im);self.preview.configure(image=self.photo,text="");self.info.set(f"{m['status']} | {m['ms']:.2f} ms | fila {len(self.jobs)}")
        except Exception as e:messagebox.showerror("Erro",str(e))
    def invalidate(self):
        if self.last:
            try:self.r.invalidate(*self.last[0]);self.info.set("Cache invalidado")
            except Exception as e:messagebox.showerror("Erro",str(e))
    def rollback(self):
        if self.last:
            try:self.r.rollback(*self.last[0]);self.info.set("Cache restaurado somente com prova valida")
            except Exception as e:messagebox.showerror("Erro",str(e))
    def save(self):
        if self.last:
            p=filedialog.asksaveasfilename(defaultextension=".png",filetypes=[("PNG","*.png")])
            if p:atomic(Path(p),self.last[1])
def main():
    p=argparse.ArgumentParser();p.add_argument("--renderer",required=True);p.add_argument("--cache",required=True);p.add_argument("--selftest",action="store_true");p.add_argument("--scene");p.add_argument("--proof");a=p.parse_args()
    app=Studio(a.renderer,a.cache)
    if a.selftest:
        app.withdraw();app.scene=json.loads(Path(a.scene).read_text());app.proof=json.loads(Path(a.proof).read_text());app.size.set("384");app.angle.set("-18");app.add_job();assert len(app.jobs)==1;app.run_job();assert app.last and app.last[2]["status"] in ("miss","hit");app.render();assert app.last[2]["status"]=="hit";app.invalidate();app.rollback();app.render();assert app.last[2]["status"]=="hit";assert app.preview.cget("image");print("PASS studio queue / render image / invalidate / rollback");app.destroy()
    else:app.mainloop()
if __name__=="__main__":main()
