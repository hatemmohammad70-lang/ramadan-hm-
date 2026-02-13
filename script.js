const CITY = "Jerusalem";
const COUNTRY = "Israel";
// رمضان 1447 غالبًا يوافق Feb/Mar 2026 (تقدر تغيّر السنة إذا بدك)
const YEAR = 2026;

// أسماء الأيام بالعربي
const AR_DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

function pad2(n) { return String(n).padStart(2, "0"); }

async function fetchMonth(month) {
    // method=2 (ISNA) مثال شائع، إذا بدك طريقة ثانية بحكيلك كيف نغيّرها
    const url = `https://api.aladhan.com/v1/calendarByCity/${YEAR}/${month}?city=${encodeURIComponent(CITY)}&country=${encodeURIComponent(COUNTRY)}&method=2`;
    const res = await fetch(url);
    const json = await res.json();
    if (!json || !json.data) throw new Error("API error");
    return json.data;
}

function cleanTime(t) {
    // "04:57 (IST)" -> "04:57"
    return String(t).split(" ")[0];
}

function toArabicDate(g) {
    // g = { day, month: { en }, year }
    // بطلع: "18 February"
    return `${g.day} ${g.month.en} ${g.year}`;
}

async function main() {
    document.getElementById("locNote").textContent = `المواقيت حسب القدس — يتم تعبئتها تلقائيًا`;

    // اجلب 12 شهر عشان نضمن كل رمضان 100%
    let all = [];
    for (let m = 1; m <= 12; m++) {
        const data = await fetchMonth(m);
        all = all.concat(data);
    }


    // فلترة أيام رمضان فقط (Hijri month number 9)
    const ramadanDays = all.filter(d => Number(d.date.hijri.month.number) === 9);

    const rowsEl = document.getElementById("rows");
    rowsEl.innerHTML = "";

    ramadanDays.forEach((d, idx) => {
        const g = d.date.gregorian;
        const weekdayEn = g.weekday.en; // e.g., "Wednesday"
        const jsDay = new Date(`${g.year}-${pad2(g.month.number)}-${pad2(g.day)}`).getDay();
        const dayAr = AR_DAYS[jsDay];

        const fajr = cleanTime(d.timings.Fajr);
        const maghrib = cleanTime(d.timings.Maghrib);

        const row = document.createElement("div");
        row.className = "row";
        row.innerHTML = `
      <div>${dayAr}</div>
      <div>${idx + 1}</div>
      <div>${toArabicDate(g)}</div>
      <div>${fajr}</div>
      <div>${maghrib}</div>
    `;
        rowsEl.appendChild(row);
    });

    if (ramadanDays.length === 0) {
        rowsEl.innerHTML = `<div style="opacity:.8">لم يتم العثور على رمضان ضمن الشهور المحددة. غيّر YEAR أو وسّع الأشهر.</div>`;
    }
}

main().catch(err => {
    console.error(err);
    document.getElementById("rows").innerHTML =
        `<div style="opacity:.8">صار خطأ بجلب البيانات. تأكد من الإنترنت أو جرّب مرة ثانية.</div>`;
});
