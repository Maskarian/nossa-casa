"""Guarda um texto protegido pelo próprio Windows: só este usuário, neste computador, consegue abrir."""
import ctypes
from ctypes import wintypes as w


class BLOCO(ctypes.Structure):
    _fields_ = [("tam", w.DWORD), ("dados", ctypes.POINTER(ctypes.c_ubyte))]


def _passar(funcao, dados):
    crypt = ctypes.WinDLL("crypt32", use_last_error=True)
    kernel = ctypes.WinDLL("kernel32", use_last_error=True)
    kernel.LocalFree.argtypes, kernel.LocalFree.restype = [w.LPVOID], w.LPVOID
    f = getattr(crypt, funcao)
    f.argtypes, f.restype = [ctypes.POINTER(BLOCO), w.LPVOID, w.LPVOID, w.LPVOID, w.LPVOID, w.DWORD, ctypes.POINTER(BLOCO)], w.BOOL
    area = (ctypes.c_ubyte * len(dados)).from_buffer_copy(dados)
    entra, sai = BLOCO(len(dados), area), BLOCO()
    if not f(ctypes.byref(entra), None, None, None, None, 1, ctypes.byref(sai)):
        raise ctypes.WinError(ctypes.get_last_error())
    try:
        return ctypes.string_at(sai.dados, sai.tam)
    finally:
        kernel.LocalFree(sai.dados)


def fechar(texto):
    return _passar("CryptProtectData", texto.encode("utf-8"))


def abrir(dados):
    return _passar("CryptUnprotectData", dados).decode("utf-8")
