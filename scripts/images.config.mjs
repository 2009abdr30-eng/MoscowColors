// Every production image, where it comes from and how it is processed.
// grade: apply the warm house grade (mixed-source photos only; never product shots).
// crop: { left, top, width, height } in source pixels, applied before resizing.
// trim: trim transparent padding (cut-outs).
// To add your own photo: drop it in assets/raw/user-provided/, add an entry here, run `pnpm images`.
export const images = [
  // Moscow Colors logo, a 1340 px transparent square the owner cut to sit in a circle (2026-12-06). Used as supplied,
  // no crop: it fills a white disc in a gold ring (components/brand/Wordmark.tsx). Small widths only: drawn at 48–152 px.
  { id: "logo", src: "assets/raw/user-provided/logo-moscow-colors-round.png", group: "brand", alpha: true,
    widths: [96, 160, 240, 320, 480],
    alt: { en: "Moscow Colors Beauty & Spa by Rania Refaat logo", ar: "شعار موسكو كالرز للتجميل والسبا من رانيا رفعت" } },

  // HUFFS — official product imagery from huffs.net (owner's own product)
  { id: "huffs-1000", src: "assets/raw/huffs/product-1000ml.jpg", group: "product",
    alt: { en: "HUFFS Repair Formula hair treatment, 1000 ml jar", ar: "علاج الشعر HUFFS تركيبة الإصلاح، عبوة ١٠٠٠ مل" } },
  { id: "huffs-500", src: "assets/raw/huffs/product-500ml.jpg", group: "product",
    alt: { en: "HUFFS Repair Formula hair treatment, 500 ml jar", ar: "علاج الشعر HUFFS تركيبة الإصلاح، عبوة ٥٠٠ مل" } },
  { id: "huffs-flatlay", src: "assets/raw/huffs/product-plainwithbackground.jpg", group: "product",
    alt: { en: "HUFFS 1000 ml jar on stone with frangipani flowers and argan nuts", ar: "عبوة HUFFS ١٠٠٠ مل على حجر مع زهور الفرانجيباني وثمار الأرجان" } },
  { id: "huffs-cutout-1000", src: "assets/raw/huffs/variant-1000fl.png", group: "product", trim: true, alpha: true,
    alt: { en: "HUFFS 1000 ml jar", ar: "عبوة HUFFS ١٠٠٠ مل" } },
  { id: "huffs-cutout-500", src: "assets/raw/huffs/variant-500fl.png", group: "product", trim: true, alpha: true,
    alt: { en: "HUFFS 500 ml jar", ar: "عبوة HUFFS ٥٠٠ مل" } },
  { id: "huffs-logo", src: "assets/raw/huffs/logo-huffs.png", group: "product", trim: true, alpha: true,
    alt: { en: "HUFFS Hair Treatment logo", ar: "شعار HUFFS لعلاج الشعر" } },

  // HUFFS before / after — the salon's own photos, sent by the owner 2026-12-06 (960×1280, each pair the same frame
  // size). No crop and no grade: results are shown as photographed. hq: gentler compression (scripts/process-images.mjs).
  { id: "ba-1-before", src: "assets/raw/user-provided/huffs-ba-1-before.jpg", group: "gallery", hq: true,
    alt: { en: "Client 1 before the HUFFS treatment: frizzy, tangled hair at the crown, a gloved hand lifting a section", ar: "العميلة 1 قبل علاج HUFFS: شعر مجعد ومتشابك عند أعلى الرأس، ويد بقفاز ترفع خصلة منه" } },
  { id: "ba-1-after", src: "assets/raw/user-provided/huffs-ba-1-after.jpg", group: "gallery", hq: true,
    alt: { en: "Client 1 after the HUFFS treatment: smooth, glossy hair lying flat from the parting", ar: "العميلة 1 بعد علاج HUFFS: شعر ناعم ولامع ينسدل مستويًا من الفرق" } },
  { id: "ba-2-before", src: "assets/raw/user-provided/huffs-ba-2-before.jpg", group: "gallery", hq: true,
    alt: { en: "Client 2 before the HUFFS treatment: shoulder-length, tightly curled, frizzy hair with caramel ends, seen from behind", ar: "العميلة 2 قبل علاج HUFFS: شعر مجعد كثيف بطول الكتفين وأطرافه بلون الكراميل، من الخلف" } },
  { id: "ba-2-after", src: "assets/raw/user-provided/huffs-ba-2-after.jpg", group: "gallery", hq: true,
    alt: { en: "Client 2 after the HUFFS treatment: straight, smooth hair with caramel ends falling past the shoulders, seen from behind", ar: "العميلة 2 بعد علاج HUFFS: شعر ناعم مفرود بأطراف بلون الكراميل ينسدل تحت الكتفين، من الخلف" } },
  { id: "ba-3-before", src: "assets/raw/user-provided/huffs-ba-3-before.jpg", group: "gallery", hq: true,
    alt: { en: "Client 3 before the HUFFS treatment: long, frizzy, wavy dark hair, seen from behind", ar: "العميلة 3 قبل علاج HUFFS: شعر داكن طويل مموج ومجعد، من الخلف" } },
  { id: "ba-3-after", src: "assets/raw/user-provided/huffs-ba-3-after.jpg", group: "gallery", hq: true,
    alt: { en: "Client 3 after the HUFFS treatment: long, straight, glossy brown hair, seen from behind", ar: "العميلة 3 بعد علاج HUFFS: شعر بني طويل ناعم ولامع، من الخلف" } },
  { id: "ba-4-before", src: "assets/raw/user-provided/huffs-ba-4-before.jpg", group: "gallery", hq: true,
    alt: { en: "Client 4 before the HUFFS treatment: frizzy, curly brown hair with highlights, seen from behind", ar: "العميلة 4 قبل علاج HUFFS: شعر بني مجعد بخصلات فاتحة، من الخلف" } },
  { id: "ba-4-after", src: "assets/raw/user-provided/huffs-ba-4-after.jpg", group: "gallery", hq: true,
    alt: { en: "Client 4 after the HUFFS treatment: straight, shiny brown hair with highlights, seen from behind", ar: "العميلة 4 بعد علاج HUFFS: شعر بني ناعم ولامع بخصلات فاتحة، من الخلف" } },

  // Instagram (@moscowcolors and @lipcolorbyraniarefaatt) — business's own channel, 640px max
  { id: "ig-01", src: "assets/raw/instagram/ig-01-Df-W3ngBZ00.jpg", group: "gallery", grade: true, post: "https://www.instagram.com/moscowcolors/reel/Df-W3ngBZ00/",
    alt: { en: "A stylist blow-drying a client's freshly washed hair", ar: "مصففة تجفف شعر عميلة بعد غسله" } },
  { id: "ig-04", src: "assets/raw/instagram/ig-04-Dgj_tFdMb-p.jpg", group: "gallery", grade: true, post: "https://www.instagram.com/moscowcolors/reel/Dgj_tFdMb-p/",
    alt: { en: "Brow tattoo removal results after the first and second sessions", ar: "نتائج إزالة تاتو الحواجب بعد الجلسة الأولى والثانية" } },
  { id: "ig-08", src: "assets/raw/instagram/ig-08-DgaHzeYI0q7.jpg", group: "gallery", grade: true, post: "https://www.instagram.com/moscowcolors/reel/DgaHzeYI0q7/",
    alt: { en: "A team member holding a lip brush, explaining lip colour", ar: "عضوة من الفريق تمسك فرشاة شفاه وتشرح لون الشفاه" } },
  { id: "ig-09", src: "assets/raw/instagram/ig-09-DgYUE5OkSJw.jpg", group: "gallery", grade: true, post: "https://www.instagram.com/lipcolorbyraniarefaatt/p/DgYUE5OkSJw/",
    alt: { en: "Close-up of soft pink lip colour work", ar: "لقطة قريبة للون شفاه وردي ناعم" } },
  { id: "ig-10", src: "assets/raw/instagram/ig-10-DgYGMdrovij.jpg", group: "services", grade: true, post: "https://www.instagram.com/moscowcolors/p/DgYGMdrovij/",
    alt: { en: "A jar of clove and rose-petal body scrub", ar: "برطمان مقشر الجسم بالقرنفل وبتلات الورد" } },
  { id: "ig-11", src: "assets/raw/instagram/ig-11-DgX0a9rxgjq.jpg", group: "gallery", grade: true, post: "https://www.instagram.com/lipcolorbyraniarefaatt/p/DgX0a9rxgjq/",
    alt: { en: "A smiling client showing her healed lip colour", ar: "عميلة مبتسمة تظهر لون شفاهها بعد التعافي" } },
  { id: "ig-12", src: "assets/raw/instagram/ig-12-DgSQU9DoCRc.jpg", group: "gallery", grade: true, post: "https://www.instagram.com/moscowcolors/reel/DgSQU9DoCRc/",
    alt: { en: "Old blue-toned brow tattoo before and after removal sessions", ar: "تاتو حواجب قديم بلون أزرق قبل وبعد جلسات الإزالة" } },

  // Treatment cards — generated stand-ins (Google Flow, Nano Banana, 2026-12-06), not photos of the salon or its guests.
  // Prompts and picks: assets/SOURCES.md. Replace each with the owner's own photo when it arrives (same id, new src).
  // No grade: generated to the brand palette already.
  ...[
    { slug: "moroccan-bath",
      alt: { en: "A brass bowl of sugar scrub with rose petals and cloves on hammam marble, beside a black kessa glove and a copper bowl", ar: "وعاء نحاسي فيه مقشر سكر ببتلات الورد والقرنفل على رخام الحمّام، بجانبه ليفة كيس سوداء ووعاء من النحاس" } },
    { slug: "divine-aqua-therapy",
      alt: { en: "A relaxed woman with her eyes closed, a cream mask on her face and her hair wrapped in a towel, as steam drifts over her", ar: "امرأة مسترخية مغمضة العينين، على وجهها قناع كريمي وشعرها ملفوف بمنشفة، والبخار يتصاعد حولها" } },
    { slug: "diamond-asmr",
      alt: { en: "A soft brush swept slowly across the cheek of a relaxed woman with her eyes closed", ar: "فرشاة ناعمة تمرّ ببطء على خد امرأة مسترخية مغمضة العينين" } },
    { slug: "massage", crop: { left: 0, top: 0, width: 2048, height: 1640 }, // the bottom fifth cut on purpose
      alt: { en: "A therapist's hands massaging oil into the shoulders of a woman lying face down on a massage table", ar: "يدا المعالِجة تدلّكان كتفي امرأة بالزيت وهي مستلقية على بطنها فوق سرير التدليك" } },
    { slug: "aqua-hair-spa",
      alt: { en: "Warm water running through long dark hair in a salon basin while a therapist massages the scalp", ar: "ماء دافئ ينساب على شعر طويل داكن في حوض الصالون بينما تدلّك المعالِجة فروة الرأس" } },
    { slug: "waxing",
      alt: { en: "A wooden spatula lifting warm honey-coloured wax from a wax warmer, with waxing strips and cotton pads on a marble tray", ar: "عصا خشبية ترفع شمعًا دافئًا بلون العسل من جهاز تسخين الشمع، مع شرائط الواكس وأقراص القطن على صينية رخامية" } },
    { slug: "haircut",
      alt: { en: "A stylist combing and trimming a client's long dark hair, seen from behind", ar: "مصففة تمشّط شعر عميلة طويلًا داكنًا وتقصّ أطرافه، من الخلف" } },
    { slug: "hair-extensions",
      alt: { en: "A stylist clipping a weft of hair extensions into a client's long dark hair, seen from behind", ar: "مصففة تثبّت خصلة من وصلات الشعر في شعر عميلة طويل داكن، من الخلف" } },
    { slug: "deep-facial",
      alt: { en: "A facialist brushing a clay mask onto the cheek of a relaxed client whose hair is wrapped in a towel", ar: "أخصائية بشرة تضع قناع طين بالفرشاة على خد عميلة مسترخية شعرها ملفوف بمنشفة" } },
    { slug: "hydrafacial",
      alt: { en: "A gloved hand gliding a hydrodermabrasion wand across the cheek of a relaxed client with her eyes closed", ar: "يد بقفاز تمرّر جهاز تنظيف البشرة المائي على خد عميلة مسترخية مغمضة العينين" } },
    { slug: "back-cleansing",
      alt: { en: "A facialist in gloves brushing a cream mask across a client's upper back as she lies face down", ar: "أخصائية بقفازات تضع قناعًا كريميًا بالفرشاة على أعلى ظهر عميلة مستلقية على بطنها" } },
    { slug: "permanent-makeup",
      alt: { en: "A gloved hand holding a permanent-makeup pen above a tray of nude, rose and berry pigments", ar: "يد بقفاز تمسك قلم المكياج الدائم فوق صينية فيها أصباغ بدرجات النيود والوردي والتوتي" } },
    { slug: "lash-extensions",
      alt: { en: "Tweezers placing a single lash extension on a closed eye, with a gel pad under the lashes", ar: "ملقط يضع رمشًا واحدًا من وصلات الرموش على عين مغمضة، مع لاصقة جل تحت الرموش" } },
    { slug: "lash-brow-lift", crop: { left: 240, top: 240, width: 1580, height: 1580 }, // the source frames this close-up inside a border
      alt: { en: "A spoolie brushing full, lifted brow hairs upward above a closed eye", ar: "فرشاة حواجب تمشّط شعر الحاجب الكثيف إلى الأعلى فوق عين مغمضة" } },
    { slug: "pmu-removal",
      alt: { en: "A gloved hand pressing a cotton swab along the brow of a relaxed client, with a small dropper bottle on a tray behind", ar: "يد بقفاز تمرّر عود قطن على حاجب عميلة مسترخية، وخلفها زجاجة صغيرة بقطّارة على صينية" } },
    { slug: "manicure-pedicure",
      alt: { en: "A manicurist shaping a client's natural oval nails with a file over a folded linen towel", ar: "أخصائية أظافر تبرد أظافر عميلة الطبيعية بشكل بيضاوي فوق منشفة كتان مطوية" } },
  ].map(({ slug, ...rest }) => ({ id: `svc-${slug}`, src: `assets/raw/generated/svc-${slug}.jpg`, group: "services", generated: true, ...rest })),
];

export const widths = [480, 768, 1080, 1600, 2400];
