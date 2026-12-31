"""Local Windows Credential Manager setup. Never accept an API key as an argument."""
import ctypes as c
from ctypes import wintypes as w
import os
import re

TARGET="DocLens/Gemini/FreeTier/Local"
MODEL="gemini-3.1-flash-lite"

class Credential(c.Structure):
    _fields_=[("Flags",w.DWORD),("Type",w.DWORD),("TargetName",w.LPWSTR),
              ("Comment",w.LPWSTR),("LastWritten",w.FILETIME),("CredentialBlobSize",w.DWORD),
              ("CredentialBlob",c.c_void_p),("Persist",w.DWORD),("AttributeCount",w.DWORD),
              ("Attributes",c.c_void_p),("TargetAlias",w.LPWSTR),("UserName",w.LPWSTR)]

def api():
    if os.name!="nt":
        raise OSError("Windows required")
    dll=c.WinDLL("Advapi32",use_last_error=True)
    dll.CredReadW.argtypes=[w.LPCWSTR,w.DWORD,w.DWORD,c.POINTER(c.POINTER(Credential))]
    dll.CredWriteW.argtypes=[c.POINTER(Credential),w.DWORD]
    dll.CredFree.argtypes=[c.c_void_p]
    dll.CredFree.restype=None
    return dll

def save(secret):
    if not re.fullmatch(r"[A-Za-z0-9._~-]{20,512}",secret):
        raise ValueError("Check the copied key.")
    buf=c.create_string_buffer(secret.encode("ascii"))
    item=Credential(Type=1,TargetName=TARGET,UserName="DocLens",
                    CredentialBlobSize=len(secret),CredentialBlob=c.addressof(buf),Persist=2)
    try:
        if not api().CredWriteW(c.byref(item),0):
            raise OSError("Windows could not store this credential.")
    finally:
        c.memset(buf,0,c.sizeof(buf))

def read():
    dll=api()
    ptr=c.POINTER(Credential)()
    if not dll.CredReadW(TARGET,1,0,c.byref(ptr)):
        raise OSError("No DocLens Gemini credential available")
    try:
        return c.string_at(ptr.contents.CredentialBlob,ptr.contents.CredentialBlobSize).decode("ascii")
    finally:
        dll.CredFree(ptr)

def dialog():
    import tkinter as tk
    import webbrowser
    from tkinter import ttk
    win=tk.Tk()
    win.title("DocLens | Gemini Free Tier")
    win.resizable(False,False)
    box=ttk.Frame(win,padding=24)
    box.pack()
    def label(text):
        ttk.Label(box,text=text,wraplength=470,justify="left").pack(anchor="w",pady=6)
    ttk.Label(box,text="Connect Gemini securely",font=("Segoe UI",16,"bold")).pack(anchor="w")
    label("Create a key in Google AI Studio for a Free Tier project without linked billing. Do not upgrade or add a payment method.")
    ttk.Button(box,text="Open Google AI Studio · API keys",command=lambda:webbrowser.open("https://aistudio.google.com/api-keys")).pack(anchor="w")
    label("Paste the key here only. It will be saved for this Windows user in Credential Manager under "+TARGET+". Saving replaces only this entry.")
    entry=ttk.Entry(box,width=58,show="*",exportselection=False)
    entry.pack(fill="x")
    ok=tk.BooleanVar()
    ttk.Checkbutton(box,text="I verified Free Tier with no billing account linked.",variable=ok).pack(anchor="w",pady=10)
    label("Only synthetic excerpts will be used for the live check. No PDFs are uploaded. Normal DocLens searches remain offline.")
    status=ttk.Label(box,foreground="#9f3225")
    status.pack(anchor="w")
    def confirm():
        if not ok.get():
            status.config(text="Confirm the project tier first.")
            return
        try:
            save(entry.get().strip())
        except (ValueError,OSError):
            status.config(text="Check the key and Windows Credential Manager access.")
            return
        entry.delete(0,"end")
        win.destroy()
    ttk.Button(box,text="Save key for synthetic testing",command=confirm).pack(side="right")
    ttk.Button(box,text="Cancel",command=win.destroy).pack(side="left")
    win.after(200,entry.focus_set)
    win.mainloop()

if __name__=="__main__":
    dialog()
