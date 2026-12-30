"""Linha direta com o servidor da casa (WebSocket), só com a biblioteca padrão do Python."""
import base64
import os
import socket
import ssl
import struct
from urllib.parse import urlparse

SILENCIO = 45  # segundos sem notícia até perguntar se a linha ainda está viva


class Fio:
    def __init__(self, endereco, codigo):
        p = urlparse(endereco)
        seguro = p.scheme == "https"
        self.s = socket.create_connection((p.hostname, p.port or (443 if seguro else 80)), 20)
        try:
            if seguro:
                self.s = ssl.create_default_context().wrap_socket(self.s, server_hostname=p.hostname)
            chave = base64.b64encode(os.urandom(16)).decode()
            self.s.sendall((f"GET /api/ws HTTP/1.1\r\nHost: {p.netloc}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
                            f"Sec-WebSocket-Key: {chave}\r\nSec-WebSocket-Version: 13\r\nSec-WebSocket-Protocol: casa, {codigo}\r\n"
                            f"User-Agent: NossaCasa\r\n\r\n").encode())
            self.sobra = b""
            while b"\r\n\r\n" not in self.sobra:
                if len(self.sobra) > 16384:
                    raise ConnectionError("resposta estranha")
                self._receber()
            topo, self.sobra = self.sobra.split(b"\r\n\r\n", 1)
            if topo.split(b" ", 2)[1:2] != [b"101"]:
                raise ConnectionError("o servidor não aceitou a linha direta")
            self.s.settimeout(SILENCIO)
        except BaseException:
            self.s.close()
            raise

    def _receber(self):
        d = self.s.recv(4096)
        if not d:
            raise ConnectionError("linha encerrada")
        self.sobra += d

    def _enviar(self, tipo, dados=b""):
        m = os.urandom(4)
        self.s.sendall(bytes([0x80 | tipo, 0x80 | len(dados)]) + m + bytes(b ^ m[i % 4] for i, b in enumerate(dados)))

    def _quadro(self):
        """Um quadro completo, ou None. O que chegou pela metade fica guardado para a próxima leitura."""
        b = self.sobra
        if len(b) < 2:
            return None
        n, i = b[1] & 127, 2
        if n == 126:
            if len(b) < 4:
                return None
            n, i = struct.unpack(">H", b[2:4])[0], 4
        elif n == 127:
            raise ConnectionError("mensagem grande demais")
        if len(b) < i + n:
            return None
        self.sobra = b[i + n:]
        return b[0] & 15, b[i:i + n]

    def mensagens(self):
        """Uma vez para cada mudança na casa. Termina com OSError quando a linha cai."""
        perguntou = False
        while True:
            q = self._quadro()
            if q is None:
                try:
                    self._receber()
                    perguntou = False
                except TimeoutError:
                    if perguntou:
                        raise ConnectionError("sem resposta") from None
                    perguntou = True
                    self._enviar(1, b"ping")
                continue
            tipo, dados = q
            if tipo == 8:
                raise ConnectionError("linha encerrada")
            if tipo == 9:
                self._enviar(10, dados[:125])
            elif tipo == 1 and dados != b"pong":
                yield dados.decode("utf-8", "replace")

    def fechar(self):
        self.s.close()
