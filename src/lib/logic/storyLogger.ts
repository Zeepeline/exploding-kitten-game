/**
 * Story Logger: Konversi pesan aksi mentah menjadi narasi cerita kocak.
 */

export function convertToStoryMessage(message: string): string {
  if (message.endsWith('menarik kartu.')) {
    const name = message.replace(' menarik kartu.', '');
    const stories = [
      `Dengan keringat dingin, ${name} memberanikan diri menarik selembar kartu... Dan ia selamat!`,
      `${name} memejamkan mata erat-erat dan mencabut satu kartu. Fiuh!`,
      `${name} mengambil kartu dari dek dengan tangan gemetar...`,
      `Takdir berpihak pada ${name}! Satu kartu ditarik dengan aman.`
    ];
    return stories[Math.floor(Math.random() * stories.length)];
  }

  if (message.endsWith('meledak (Imploding Kitten)!')) {
    const name = message.replace(' meledak (Imploding Kitten)!', '');
    return `💥 DUARRR! ${name} tersedot lubang hitam dari Imploding Kitten dan hancur lebur!`;
  }

  if (message === 'Aksi DIBATALKAN (NOPED)!') {
    const stories = [
      `TIDAK BISA! Seekor Jackanope melompat dan membatalkan aksi tersebut! NOPED!`,
      `GAK BOLEH! Aksi barusan digagalkan secara kejam oleh kartu NOPE!`,
      `NOPE! Aksi tersebut hangus terbakar penolakan!`
    ];
    return stories[Math.floor(Math.random() * stories.length)];
  }

  if (message.endsWith('memainkan Pair!')) {
    const name = message.replace(' memainkan Pair!', '');
    return `👥 ${name} mengeluarkan sepasang kucing kembar untuk melancarkan rencana jahatnya!`;
  }

  if (message.includes('mengeksekusi Skip')) {
    const name = message.split(' mengeksekusi ')[0];
    const stories = [
      `💨 ${name} melompati gilirannya secepat kilat!`,
      `Jurus seribu bayang! ${name} kabur dan melempar gilirannya ke pemain berikutnya!`,
      `Kaburr! ${name} menggunakan kartu Skip untuk menghindari maut.`
    ];
    return stories[Math.floor(Math.random() * stories.length)];
  }

  if (message.includes('mengeksekusi Shuffle')) {
    const name = message.split(' mengeksekusi ')[0];
    const stories = [
      `🔄 ${name} mengocok dek dengan liar sampai semua kartu pusing!`,
      `Takdir diacak kembali! ${name} mengocok tumpukan kartu.`,
      `Dek diacak-acak oleh ${name} seperti sedang blender bumbu dapur!`
    ];
    return stories[Math.floor(Math.random() * stories.length)];
  }

  if (message.includes('mengeksekusi Attack')) {
    const name = message.split(' mengeksekusi ')[0];
    return `⚔️ SERANGAN! ${name} menyerang! Pemain berikutnya harus mengambil 2 giliran sekaligus!`;
  }

  if (message.includes('mengeksekusi TargetedAttack')) {
    const name = message.split(' mengeksekusi ')[0];
    return `🎯 SERANGAN BERPRESEISI! ${name} mengirimkan panda penendang selangkangan ke targetnya!`;
  }

  if (message.includes('mengeksekusi SeeTheFuture')) {
    const name = message.split(' mengeksekusi ')[0];
    return `🔮 ${name} menggunakan bola kristal untuk mengintip 3 kartu teratas dek...`;
  }

  if (message.includes('mengeksekusi AlterTheFuture')) {
    const name = message.split(' mengeksekusi ')[0];
    return `🧙‍♂️ ${name} merapal mantra Alter The Future untuk mengubah takdir dek!`;
  }

  if (message.endsWith('menjinakkan bom!')) {
    const name = message.replace(' menjinakkan bom!', '');
    const stories = [
      `🛠️ KABEL DIKAPOK! ${name} berhasil menjinakkan Exploding Kitten dengan Defuse!`,
      `Fiuh! ${name} selamat dari maut setelah menjinakkan bom tepat waktu!`,
      `Bom berhasil dilegitimasi! ${name} aman berkat kartu Defuse.`
    ];
    return stories[Math.floor(Math.random() * stories.length)];
  }

  if (message.endsWith('meledak!')) {
    const name = message.replace(' meledak!', '');
    const stories = [
      `💥 KABOOM! ${name} meledak menjadi serpihan debu kosmik! Dadah...`,
      `💥 DUARRR! ${name} hangus terbakar ledakan Exploding Kitten!`,
      `💥 RIP! ${name} tereliminasi akibat ledakan kucing pembawa bom!`
    ];
    return stories[Math.floor(Math.random() * stories.length)];
  }

  if (message.includes('mencuri kartu')) {
    const match = message.match(/(.+) mencuri kartu (.+) dari (.+)!/);
    if (match) {
      const stealer = match[1];
      const card = match[2];
      const target = match[3];
      const stories = [
        `🥷 Copet! ${stealer} menyelinap dan mencuri kartu ${card} dari tangan ${target}!`,
        `Tangan jahil ${stealer} berhasil merampas kartu ${card} milik ${target}!`,
        `💥 Aksi pencurian! ${stealer} mengambil kartu ${card} dari dompet ${target}!`
      ];
      return stories[Math.floor(Math.random() * stories.length)];
    }
  }

  if (message.includes('menarik kartu dari bawah')) {
    const name = message.split(' menarik kartu dari bawah')[0];
    return `🥪 ${name} memakan roti penakutnya dan menarik kartu paling bawah dek!`;
  }

  if (message.includes('menukar kartu atas dan bawah')) {
    const name = message.split(' menukar kartu atas dan bawah')[0];
    return `🔄 ${name} membalikkan takdir dek dengan menukar kartu paling atas dan paling bawah!`;
  }

  if (message.includes('mengeksekusi Favor')) {
    const name = message.split(' mengeksekusi ')[0];
    return `🥺 ${name} meminta belas kasihan (Favor) untuk mendapatkan kartu gratis!`;
  }

  if (message.includes('mengeksekusi Nope')) {
    const name = message.split(' mengeksekusi ')[0];
    return `🙅‍♂️ ${name} berteriak "NOPE!" untuk membatalkan aksi!`;
  }

  return message;
}
