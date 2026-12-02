const api = "https://api.github.com";
const contents = "/repos/GabrielSpina/following-app-dados/contents/estudos.json";
const branch = "main";

export function connect(token) {
  async function request(path, data) {
    const response = await fetch(api + path, {
      method: data ? "PUT" : "GET",
      cache: "no-store",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: "Bearer " + token,
        ...(data && { "Content-Type": "application/json" })
      },
      ...(data && { body: JSON.stringify(data) })
    });
    if (!response.ok) {
      const message = {
        401: "Token inválido ou expirado.",
        403: "O token não tem a permissão necessária ou o GitHub limitou as chamadas.",
        404: "Confira se o token tem acesso ao repositório privado de estudos."
      }[response.status] ?? "O GitHub retornou um erro. Tente novamente.";
      throw Object.assign(new Error(message), { status: response.status });
    }
    return response.json();
  }

  async function read() {
    const file = await request(contents + "?ref=" + branch);
    const bytes = Uint8Array.from(atob(file.content), character => character.charCodeAt(0));
    const state = JSON.parse(new TextDecoder().decode(bytes));
    if (state.version !== 1 || !Array.isArray(state.profiles)) {
      throw new Error("Formato de dados incompatível.");
    }
    return { state, sha: file.sha };
  }

  async function update(change) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const { state, sha } = await read();
      if (!change(state)) return state;
      const bytes = new TextEncoder().encode(JSON.stringify(state, null, 2) + "\n");
      let binary = "";
      for (const byte of bytes) binary += String.fromCharCode(byte);
      try {
        await request(contents, {
          branch, sha, content: btoa(binary), message: "Atualizar registro de estudos"
        });
        return state;
      } catch (error) {
        if (![409, 422].includes(error.status)) throw error;
      }
    }
    throw new Error("Houve alterações simultâneas. Tente salvar novamente.");
  }

  return { read, update, user: () => request("/user") };
}
