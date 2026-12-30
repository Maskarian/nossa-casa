"""Ícone perto do relógio e avisos do Windows, só com o que o Windows já tem."""
import ctypes
import queue
import time
from ctypes import wintypes as w

u = ctypes.WinDLL("user32", use_last_error=True)
s = ctypes.WinDLL("shell32", use_last_error=True)
k = ctypes.WinDLL("kernel32", use_last_error=True)
som = ctypes.WinDLL("winmm")
LRESULT = ctypes.c_ssize_t
WNDPROC = ctypes.WINFUNCTYPE(LRESULT, w.HWND, w.UINT, w.WPARAM, w.LPARAM)
WM_DESTROY, WM_CLOSE, WM_TIMER, WM_ICONE, WM_AVISO = 0x2, 0x10, 0x113, 0x8001, 0x8002
CLIQUE, CLIQUE_DIREITO, CLIQUE_AVISO = 0x202, 0x205, 0x405


class WNDCLASS(ctypes.Structure):
    _fields_ = [("style", w.UINT), ("proc", WNDPROC), ("a", ctypes.c_int), ("b", ctypes.c_int), ("inst", w.HINSTANCE),
                ("icone", w.HANDLE), ("cursor", w.HANDLE), ("fundo", w.HANDLE), ("menu", w.LPCWSTR), ("nome", w.LPCWSTR)]


class ICONE(ctypes.Structure):  # NOTIFYICONDATAW
    _fields_ = [("cbSize", w.DWORD), ("hWnd", w.HWND), ("uID", w.UINT), ("uFlags", w.UINT), ("msg", w.UINT),
                ("hIcon", w.HANDLE), ("dica", w.WCHAR * 128), ("estado", w.DWORD), ("mascara", w.DWORD),
                ("texto", w.WCHAR * 256), ("versao", w.UINT), ("titulo", w.WCHAR * 64), ("tipo", w.DWORD),
                ("guid", ctypes.c_byte * 16), ("grande", w.HANDLE)]


def _tipos(f, ret, *args):
    f.restype, f.argtypes = ret, args


_tipos(u.DefWindowProcW, LRESULT, w.HWND, w.UINT, w.WPARAM, w.LPARAM)
_tipos(u.RegisterClassW, w.ATOM, ctypes.POINTER(WNDCLASS))
_tipos(u.CreateWindowExW, w.HWND, w.DWORD, w.LPCWSTR, w.LPCWSTR, w.DWORD, *[ctypes.c_int] * 4, w.HWND, w.HANDLE, w.HINSTANCE, w.LPVOID)
_tipos(u.LoadImageW, w.HANDLE, w.HINSTANCE, w.LPCWSTR, w.UINT, ctypes.c_int, ctypes.c_int, w.UINT)
_tipos(u.PostMessageW, w.BOOL, w.HWND, w.UINT, w.WPARAM, w.LPARAM)
_tipos(u.GetMessageW, ctypes.c_int, ctypes.POINTER(w.MSG), w.HWND, w.UINT, w.UINT)
_tipos(u.DispatchMessageW, LRESULT, ctypes.POINTER(w.MSG))
_tipos(u.SetTimer, ctypes.c_size_t, w.HWND, ctypes.c_size_t, w.UINT, w.LPVOID)
_tipos(u.KillTimer, w.BOOL, w.HWND, ctypes.c_size_t)
_tipos(u.CreatePopupMenu, w.HMENU)
_tipos(u.AppendMenuW, w.BOOL, w.HMENU, w.UINT, ctypes.c_size_t, w.LPCWSTR)
_tipos(u.TrackPopupMenu, ctypes.c_int, w.HMENU, w.UINT, ctypes.c_int, ctypes.c_int, ctypes.c_int, w.HWND, w.LPVOID)
_tipos(u.DestroyMenu, w.BOOL, w.HMENU)
_tipos(u.DestroyWindow, w.BOOL, w.HWND)
_tipos(u.SetForegroundWindow, w.BOOL, w.HWND)
_tipos(u.ShowWindow, w.BOOL, w.HWND, ctypes.c_int)
_tipos(u.IsIconic, w.BOOL, w.HWND)
_tipos(u.FindWindowExW, w.HWND, w.HWND, w.HWND, w.LPCWSTR, w.LPCWSTR)
_tipos(s.Shell_NotifyIconW, w.BOOL, w.DWORD, ctypes.POINTER(ICONE))
_tipos(som.PlaySoundW, w.BOOL, w.LPCWSTR, w.HMODULE, w.DWORD)
_tipos(k.GetModuleHandleW, w.HMODULE, w.LPCWSTR)
_tipos(k.CloseHandle, w.BOOL, w.HANDLE)
_tipos(k.CreateMutexW, w.HANDLE, w.LPVOID, w.BOOL, w.LPCWSTR)


def primeira_vez(nome, espera=0):
    """Só um programa fica perto do relógio. O Windows solta a marca quando ele fecha."""
    fim = time.time() + espera
    while True:
        marca = k.CreateMutexW(None, False, nome)
        if ctypes.get_last_error() != 183:
            primeira_vez.marca = marca
            return True
        k.CloseHandle(marca)
        if time.time() >= fim:
            return False
        time.sleep(0.5)


def fechar_outra():
    """Pede ao programa que está perto do relógio, de uma versão anterior, para sair."""
    h = u.FindWindowExW(None, None, "NossaCasaBandeja", None)
    if h:
        u.PostMessageW(h, WM_CLOSE, 0, 0)


def mostrar_janela(titulo):
    """Traz para a frente a janela do aplicativo, se já estiver aberta."""
    h = u.FindWindowExW(None, None, "Chrome_WidgetWin_1", titulo)
    if not h:
        return False
    if u.IsIconic(h):
        u.ShowWindow(h, 9)
    u.SetForegroundWindow(h)
    return True


def tocar(arquivo):
    return bool(som.PlaySoundW(arquivo, None, 0x20000 | 0x1 | 0x2))  # arquivo, sem esperar, sem o som padrão no lugar


class Bandeja:
    def __init__(self, icone, dica, abrir, itens, escolher):
        self.abrir, self.itens, self.escolher = abrir, itens, escolher
        self.fila, self.ultimo = queue.Queue(), None
        self.proc = WNDPROC(self._proc)  # guardado para o Python não descartar
        inst = k.GetModuleHandleW(None)
        c = WNDCLASS(proc=self.proc, inst=inst, nome="NossaCasaBandeja")
        u.RegisterClassW(ctypes.byref(c))
        self.recriada = u.RegisterWindowMessageW("TaskbarCreated")
        self.h = u.CreateWindowExW(0, "NossaCasaBandeja", "Nossa casa (avisos)", 0, 0, 0, 0, 0, None, None, inst, None)
        if not self.h:
            raise ctypes.WinError(ctypes.get_last_error())
        pequeno = u.LoadImageW(None, icone, 1, 16, 16, 0x10)
        grande = u.LoadImageW(None, icone, 1, 32, 32, 0x10)
        self.d = ICONE(cbSize=ctypes.sizeof(ICONE), hWnd=self.h, uID=1, uFlags=7, msg=WM_ICONE, hIcon=pequeno, dica=dica, grande=grande)
        self._por()

    def _por(self):
        self.d.uFlags = 7
        self.no_lugar = bool(s.Shell_NotifyIconW(0, ctypes.byref(self.d)))
        if self.no_lugar:
            u.KillTimer(self.h, 1)
        else:  # logo que o Windows liga, a barra pode ainda não existir
            u.SetTimer(self.h, 1, 3000, None)

    def avisar(self, titulo, texto, dado=None, mudo=False):
        self.fila.put((titulo, texto, dado, mudo))
        u.PostMessageW(self.h, WM_AVISO, 0, 0)

    def sair(self):
        u.PostMessageW(self.h, WM_CLOSE, 0, 0)

    def _mostrar_avisos(self):
        while self.no_lugar and not self.fila.empty():
            titulo, texto, self.ultimo, mudo = self.fila.get()
            self.d.uFlags, self.d.titulo, self.d.texto = 0x10, titulo[:63], (texto or " ")[:255]
            self.d.tipo = 0x4 | 0x20 | (0x10 if mudo else 0)  # com o ícone do aplicativo; mudo quando o sininho já toca
            s.Shell_NotifyIconW(1, ctypes.byref(self.d))

    def _menu(self):
        m = u.CreatePopupMenu()
        for i, item in enumerate(self.itens(), 1):
            if item is None:
                u.AppendMenuW(m, 0x800, 0, None)
            else:
                u.AppendMenuW(m, 0x8 if item[1] else 0, i, item[0])
        p = w.POINT()
        u.GetCursorPos(ctypes.byref(p))
        u.SetForegroundWindow(self.h)
        i = u.TrackPopupMenu(m, 0x100 | 0x2 | 0x80, p.x, p.y, 0, self.h, None)
        u.PostMessageW(self.h, 0, 0, 0)
        u.DestroyMenu(m)
        if i:
            self.escolher(self.itens()[i - 1][0])

    def _proc(self, h, msg, wp, lp):
        try:
            if msg == WM_ICONE:
                if lp == CLIQUE:
                    self.abrir(None)
                elif lp == CLIQUE_DIREITO:
                    self._menu()
                elif lp == CLIQUE_AVISO:
                    self.abrir(self.ultimo)
                return 0
            if msg == WM_AVISO:
                self._mostrar_avisos()
                return 0
            if msg == WM_TIMER or msg == self.recriada:
                self._por()
                self._mostrar_avisos()
                return 0
            if msg == WM_CLOSE:
                s.Shell_NotifyIconW(2, ctypes.byref(self.d))
                u.DestroyWindow(h)
                return 0
            if msg == WM_DESTROY:
                u.PostQuitMessage(0)
                return 0
        except Exception:
            self.erro()
            return 0
        return u.DefWindowProcW(h, msg, wp, lp)

    def erro(self):
        pass

    def rodar(self):
        m = w.MSG()
        while u.GetMessageW(ctypes.byref(m), None, 0, 0) > 0:
            u.TranslateMessage(ctypes.byref(m))
            u.DispatchMessageW(ctypes.byref(m))
