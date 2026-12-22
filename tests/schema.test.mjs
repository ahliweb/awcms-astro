/**
 * Gerbang structured data.
 *
 * Setiap klaim di berkas ini dibaca MESIN, tidak pernah manusia — dan itu yang
 * membuatnya butuh tes alih-alih review. Sebuah `datePublished` yang salah tidak
 * terlihat di halaman, tidak menggagalkan build, dan tidak muncul di satu pun
 * gerbang lain; ia hanya membuat crawler mempercayai sesuatu yang tidak benar,
 * berbulan-bulan, sampai ada yang menempelkan URL-nya ke penguji Google.
 *
 * Dua cacat yang persis pernah hidup di repo ini dan dijaga di sini:
 *
 *   1. **Satu nilai mengisi dua klaim.** `datePublished` dan `dateModified`
 *      keduanya dibaca dari `updatedDate`, sehingga tidak ada satu pun halaman
 *      yang pernah melaporkan koreksi (ADR-0033).
 *   2. **`ImageObject` yang menjanjikan berkas yang tidak ada.** Properti
 *      `image` dulu selalu dipasang, menunjuk kartu yang tidak pernah
 *      dibangkitkan siapa pun.
 *
 * Jalankan dengan `bun test`.
 */
import { test, describe } from "bun:test";
import assert from "node:assert/strict";

import { articleSchema, serializeJsonLd, tipeArtikelSeksi } from "../src/lib/schema.ts";

const TERBIT = new Date("2026-08-01T02:00:00.000Z");
const DIUBAH = new Date("2026-08-05T09:30:00.000Z");

function buatMasukan(tambahan = {}) {
  return {
    locale: "id",
    canonicalUrl: "https://contoh.test/news/kabar-pertama/",
    title: "Kabar pertama",
    description: "Ringkasan kabar pertama.",
    imageAlt: "Foto kabar pertama",
    publishedDate: TERBIT,
    modifiedDate: DIUBAH,
    section: "Berita",
    tipe: "NewsArticle",
    // Sejak `awcms` #596 nama penerbit datang dari `site_profile` lewat
    // `namaPenerbit(profil)` dan bukan dari `siteConfig.name`. Ia diteruskan
    // sebagai nilai supaya fungsi ini tetap murni — tes ini tidak menyentuh
    // `awcms` sama sekali, dan itulah yang membuatnya tetap bisa dijalankan.
    penerbit: "Redaksi Contoh",
    ...tambahan
  };
}

describe("articleSchema", () => {
  test("tipe artikel datang dari pemanggil, bukan ditebak dari isinya", () => {
    assert.equal(articleSchema(buatMasukan())["@type"], "NewsArticle");
    assert.equal(articleSchema(buatMasukan({ tipe: "Article" }))["@type"], "Article");
  });

  test("datePublished dan dateModified adalah DUA nilai, bukan satu dipasang dua kali", () => {
    // Cacat yang ditutup ADR-0033. Ia tidak bisa dilihat typecheck (kedua field
    // bertipe Date), tidak terlihat di halaman, dan tidak menggagalkan apa pun.
    const skema = articleSchema(buatMasukan());

    assert.equal(skema.datePublished, TERBIT.toISOString());
    assert.equal(skema.dateModified, DIUBAH.toISOString());
    assert.notEqual(skema.datePublished, skema.dateModified);
  });

  test("tanggal diteruskan APA ADANYA, tidak dijepit", () => {
    // Menjepit `modifiedDate` ke `max(modified, published)` akan membuat
    // gerbang urutan tanggal di `audit:konten` mustahil merah — dan dengan itu
    // menyembunyikan data yang tidak konsisten alih-alih menampilkannya.
    // ADR-0033 §Alternatif menolaknya; tes ini yang menguncinya, karena
    // penjepitan adalah tiga karakter yang lolos typecheck.
    const terbalik = articleSchema(
      buatMasukan({ publishedDate: DIUBAH, modifiedDate: TERBIT })
    );

    assert.equal(terbalik.datePublished, DIUBAH.toISOString());
    assert.equal(terbalik.dateModified, TERBIT.toISOString());
  });

  test("author BAWAANNYA organisasi — tidak pernah nama seorang editor", () => {
    // Paritas dengan awcms, yang memancarkan byline tingkat organisasi dan
    // mencatat alasannya: identitas pengguna internal di structured data publik
    // adalah permukaan PII baru. `NewsArticle` tanpa author sekaligus lebih
    // miskin daripada `Article` yang digantikannya.
    //
    // Judul tes ini dulu berbunyi "author selalu ada, dan ia ORGANISASI".
    // Separuh pertamanya masih berlaku; separuh keduanya DISEMPITKAN oleh
    // `awcms` ADR-0109, dan tes byline di bawah adalah separuh yang lain.
    // Membiarkan judul lama berdiri akan membuat gerbang ini terbaca sebagai
    // larangan terhadap perilaku yang justru sengaja ditambahkan.
    const { author } = articleSchema(buatMasukan());

    assert.equal(author["@type"], "Organization");
    assert.equal(typeof author.name, "string");
    assert.ok(author.name.length > 0, "author.name kosong");
    // Ia adalah PENERBIT yang dikirim pemanggil, bukan nama yang ditulis di
    // dalam berkas skema. Nama penerbit yang hanya bisa diganti dengan
    // menyunting repo adalah identitas satu situs yang terbawa ke situs
    // berikutnya — cacat yang ditutup `awcms` #596.
    assert.equal(author.name, "Redaksi Contoh");
  });

  test("author ditulis INLINE, bukan sebagai rujukan @id", () => {
    // Pembaca structured data yang tidak menyelesaikan `@id` akan membaca
    // artikel tanpa penulis sama sekali — persis keadaan yang author ini ada
    // untuk mengakhirinya.
    const { author } = articleSchema(buatMasukan());
    assert.equal("@id" in author, false);
  });

  test("byline opt-in menggantikan Organization dengan Person", () => {
    // `awcms` ADR-0109. Ia tiba lewat permukaan yang SUDAH dikonsumsi
    // (`/api/v1/blog/posts?view=full`), jadi tidak ada permukaan baru yang
    // dipanggil — yang berubah hanya isi respons.
    const { author } = articleSchema(buatMasukan({ authorByline: "Sari Wulandari" }));

    assert.equal(author["@type"], "Person");
    assert.equal(author.name, "Sari Wulandari");
  });

  test("simpul Person membawa NAMA dan tidak membawa apa pun lagi", () => {
    // Bukan kerapian. `url`, `sameAs`, atau `@id` mengubah sebuah kredit atas
    // satu tulisan menjadi identitas yang bisa diikuti lintas artikel dan lintas
    // situs — sesuatu yang tidak diminta siapa pun saat mengisi satu kolom nama.
    // Menambahkannya kelak adalah tiga karakter yang lolos setiap gerbang lain.
    const { author } = articleSchema(buatMasukan({ authorByline: "Sari Wulandari" }));

    assert.deepEqual(Object.keys(author).sort(), ["@type", "name"]);
  });

  test("byline kosong jatuh kembali ke organisasi, tidak menerbitkan Person tanpa nama", () => {
    // Adapter di `content.ts` sudah membuang nilai kosong, jadi cabang ini
    // adalah lapis kedua — dan ia ada karena `articleSchema` murni dan bisa
    // dipanggil dari mana saja. Sebuah `Person` bernama string kosong lebih
    // buruk daripada `Organization`: ia menyatakan seorang manusia menulis ini
    // lalu menolak menyebut siapa.
    for (const kosong of ["", "   "]) {
      const { author } = articleSchema(buatMasukan({ authorByline: kosong }));
      assert.equal(author["@type"], "Organization");
      assert.equal(author.name, "Redaksi Contoh");
    }
  });

  test("properti image hanya muncul bila gambarnya benar-benar ada", () => {
    assert.equal("image" in articleSchema(buatMasukan()), false);

    const dengan = articleSchema(
      buatMasukan({
        image: "https://media.contoh.test/kartu.webp",
        imageWidth: 1600,
        imageHeight: 900
      })
    );

    assert.equal(dengan.image["@type"], "ImageObject");
    assert.equal(dengan.image.width, 1600);
    assert.equal(dengan.image.height, 900);
  });

  test("ukuran gambar yang dilaporkan sumbernya menang atas konstanta kartu situs", () => {
    // Konstanta 1200x630 hanya berlaku untuk SITE_SOCIAL_IMAGE, yang
    // `.env.example` kontrakkan sebagai PNG seukuran itu. Kartu per artikel dari
    // media awcms adalah apa pun yang diunggah editor.
    const dengan = articleSchema(
      buatMasukan({ image: "https://media.contoh.test/kartu.webp", imageWidth: 1600, imageHeight: 900 })
    );
    assert.notEqual(dengan.image.width, 1200);
  });

  test("headline dipotong 110 karakter", () => {
    const panjang = "a".repeat(200);
    assert.equal(articleSchema(buatMasukan({ title: panjang })).headline.length, 110);
  });
});

describe("tipeArtikelSeksi", () => {
  // Keputusan ini pernah berupa ekspresi terner di dalam `ArtikelLayout.astro`,
  // tempat `astro check` tidak menjangkaunya dan tidak ada tes yang bisa
  // memanggilnya — jadi ia bisa dibalik tanpa satu gerbang pun berubah warna.
  test("seksi manual dan seksi tak dikenal menghasilkan Article", () => {
    assert.equal(tipeArtikelSeksi("panduan"), "Article");
    assert.equal(tipeArtikelSeksi("tab-yang-tidak-pernah-ada"), "Article");
    assert.equal(tipeArtikelSeksi(""), "Article");
  });

  test("setiap tab template ini menghasilkan Article — tak satu pun seksi berita", async () => {
    // Pasangan wajib dari tes di atas: ia yang membuktikan template TIDAK
    // diam-diam mengubah perilaku ketiga tab yang sudah ada.
    const { tabs } = await import("../src/config/site.ts");

    for (const tab of tabs) {
      assert.equal(tipeArtikelSeksi(tab.slug), "Article", tab.slug);
      assert.equal(tab.urutanSeksi, "manual", tab.slug);
    }
  });
});

describe("serializeJsonLd", () => {
  // `awcms` accepts all of these in a title and does not look inside an FAQ
  // answer. An HTML parser ends the script element at the first `</script`,
  // even inside a JSON string, and parses the rest of the value as markup.
  for (const text of [
    "</script><img src=x>",
    "<!--<script>",
    "Tom & Jerry &lt;b&gt;",
    "line\u2028separator\u2029end"
  ]) {
    test(`${JSON.stringify(text)} cannot leave the script element`, () => {
      const schema = { "@type": "Answer", text };
      const output = serializeJsonLd(schema);

      assert.doesNotMatch(output, /[<>&\u2028\u2029]/);
      // Escaping must not change what a crawler reads.
      assert.deepEqual(JSON.parse(output), schema);
    });
  }
});
