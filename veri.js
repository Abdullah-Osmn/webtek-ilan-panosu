export async function ilanlariGetir(adres) {
    const yanit = await fetch(adres);

    if (!yanit.ok) {
        throw new Error("HTTP hatası: " + yanit.status);
    }

    return await yanit.json();
}