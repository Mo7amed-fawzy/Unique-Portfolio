import { readdir, mkdir, writeFile, readFile, stat } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import sharp from 'sharp';

const source = resolve('drive-download');
const destination = resolve('public/assets/portfolio');
const brands = [
  ['dnola', 'عيادة تجميلية/dnola', 'دنولا', 'Dnola', 'healthcare', 'نسخة من logo main 1.png', 'light'],
  ['hersh', 'hersh للعطور', 'هيرش للعطور', 'Hersh Perfumes', 'commerce', 'نسخة من LOGO BLACK.png', 'light'],
  ['scoopy', 'logo sccopy', 'سكوبي', 'Scoopy', 'food', 'logo scoopy.png', 'light'],
  ['throne', 'throne', 'ثرون', 'Throne', 'commerce', 'LOGO BLUE.png', 'light'],
  ['dr-nader', 'عيادات الاسنان/dr nader', 'د. نادر', 'Dr. Nader', 'healthcare', 'logo dr nader 1.png', 'light'],
  ['ard-elmango', 'ard elmango', 'أرض المانجو', 'Ard El Mango', 'food', 'logo ard elmango.png', 'light'],
  ['kamel-travel', 'kamel travel', 'كامل ترافيل', 'Kamel Travel', 'services', '1.png', 'light'],
  ['wow', 'wow', 'واو', 'WOW', 'commerce', 'logo wow.png', 'dark'],
  ['azm', 'azm', 'عزم', 'AZM', 'services', 'logo azm.png', 'dark'],
  ['claard', 'clard', 'كلارد', 'Claard', 'commerce', 'logo clard.png', 'light'],
  ['elmawlid', 'elmawlid', 'المولد', 'El Mawlid', 'commerce', 'logo elmawlid.png', 'light'],
  ['mr-speed', 'mr speed', 'مستر سبيد', 'Mr. Speed', 'commerce', '7c527b2b-40eb-4432-ad8f-df2d3d637dd7.png', 'dark'],
  ['pc-tecno', 'pc techno', 'بي سي تكنو', 'PC Tecno', 'commerce', 'logo 2 no bg.png', 'light'],
  ['serial-store', 'serial store', 'سيريال ستور', 'Serial Store', 'commerce', 'logo serial store.png', 'light'],
  ['shaghaf', 'shaghaf', 'شغف', 'Shaghaf', 'commerce', 'logo 333 (1).png', 'dark'],
  ['sql', 'sql', 'SQL', 'SQL', 'commerce', 'logo sql.png', 'light'],
  ['trenda', 'trenda', 'تريندا', 'Trenda', 'commerce', 'logo trenda main.png', 'light'],
  ['trendat', 'trendat', 'ترندات', 'Trendat', 'services', 'LOGO1.png', 'dark'],
  ['promist', 'بروميست', 'بروميست', 'Pro Mist', 'commerce', 'logo promist.png', 'dark'],
  ['numbers-expert', 'خبير الارقام', 'خبير الأرقام', 'Numbers Expert', 'services', 'خبير الارقام اساسي.png', 'light'],
  ['dr-ahmed-mahmoud', 'صيدلية/د احمد محمود', 'صيدلية د. أحمد محمود', 'Dr. Ahmed Mahmoud Pharmacy', 'healthcare', 'logo dr ahmed mahmoud.png', 'light'],
  ['dr-omar-khaled', 'صيدلية/د عمر خالد', 'صيدلية د. عمر خالد', 'Dr. Omar Khaled Pharmacy', 'healthcare', 'logo dr omar khaled.png', 'dark'],
  ['cera', 'عيادات الاسنان/cera', 'سيرا', 'Cera', 'healthcare', 'logo cera.png', 'dark'],
  ['dr-mohamed-awish', 'عيادات الاسنان/dr mohamed awish', 'د. محمد عويش', 'Dr. Mohamed Awish', 'healthcare', 'logo dr mohamed awish .png', 'dark'],
  ['dr-mohamed-rashad', 'عيادات الاسنان/dr mohamed rashad', 'د. محمد رشاد', 'Dr. Mohamed Rashad', 'healthcare', 'logo mohamed Rashad.png', 'dark'],
  ['smile-house', 'عيادات الاسنان/dr sayed salama', 'سمايل هاوس — د. سيد سلامة', 'Smile House — Dr. Sayed Salama', 'healthcare', 'logo dr sayed salama.png', 'dark'],
  ['eltaieb', 'متجر الطيب', 'متجر الطيب', 'El Taieb', 'commerce', 'logo eltaieb.png', 'light'],
  ['wenbel-store', 'ونبل ستور', 'ونبل ستور', 'Wenbel Store', 'commerce', '06099234-de6d-4404-9143-6d49d6cc8a71.png', 'dark'],
];
const stores = [
  ['Meta Digital', 'client-01'], ['Horizon', 'client-03'],
  ['Alhur', 'client-04'], ['Best Store', 'client-06'],
  ['Hiabaa', 'client-10'], ['Qissa Nuts', 'client-09'],
  ['Burmuda Digital', 'client-12'], ['Saudi UC', 'client-18'],
  ['Staalkr', 'client-22'], ['Store 5', 'client-23'],
  ['Nanoo Dress', 'client-33'], ['Nabdi', 'client-05'],
  ['Archaz', 'archaz'],
];
const clients = JSON.parse(await readFile('content/client-projects.json', 'utf8'));
let inputBytes = 0;
let outputBytes = 0;
let imageCount = 0;

async function convert(folder, file, id, index, kind, surface, label) {
  const input = join(source, folder, file);
  const outputDirectory = join(destination, id);
  await mkdir(outputDirectory, { recursive: true });
  const outputFile = join(outputDirectory, `${index}.webp`);
  const existing = await sharp(outputFile).metadata().catch(() => null);
  if (existing?.width && existing?.height) {
    inputBytes += (await stat(input)).size;
    outputBytes += (await stat(outputFile)).size;
    imageCount++;
    return { src: `/assets/portfolio/${id}/${index}.webp`, width: existing.width, height: existing.height, kind, surface, label };
  }
  let pipeline = sharp(input);
  if (kind !== 'screen') pipeline = pipeline.trim({ threshold: 5 });
  const info = await pipeline
    .resize({ width: kind === 'logo' ? 900 : 1800, height: kind === 'logo' ? 900 : 2200, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: kind === 'logo' ? 90 : 85, alphaQuality: 100, effort: 5 })
    .toFile(outputFile);
  inputBytes += (await stat(input)).size;
  outputBytes += info.size;
  imageCount++;
  return { src: `/assets/portfolio/${id}/${index}.webp`, width: info.width, height: info.height, kind, surface, label };
}

const brandProjects = [];
for (const [id, folder, ar, en, sector, primary, primarySurface] of brands) {
  const files = (await readdir(join(source, folder))).filter((file) => /\.png$/i.test(file));
  files.sort((a, b) => a === primary ? -1 : b === primary ? 1 : a.localeCompare(b));
  const gallery = [];
  for (const [index, file] of files.entries()) {
    const white = /white|whiitr|ابيض|main2|logo trendat/i.test(file);
    const horizontal = /horizental/i.test(file);
    const surface = white || primarySurface === 'dark' ? 'dark' : 'light';
    const label = horizontal
      ? { ar: white ? 'الشعار الأفقي — النسخة البيضاء' : 'الشعار الأفقي', en: white ? 'Horizontal logo — white version' : 'Horizontal logo' }
      : { ar: white ? 'الشعار — النسخة البيضاء' : index === 0 ? 'الشعار الرئيسي' : 'نسخة إضافية من الشعار', en: white ? 'Logo — white version' : index === 0 ? 'Primary logo' : 'Alternate logo' };
    gallery.push(await convert(folder, file, id, index + 1, 'logo', surface, label));
  }
  brandProjects.push({ id, category: 'branding', sector, title: { ar, en }, description: { ar: `شعار ${ar}${gallery.length > 1 ? ' ونسخه المختلفة' : ''}. استعرض تفاصيل التصميم في معرض المشروع.`, en: `The ${en} logo${gallery.length > 1 ? ' and its variations' : ''}. Explore the artwork in the project gallery.` }, image: gallery[0], gallery });
}

const digitalProjects = [];
const variants = [
  ['Laptop and iPhone Mockup.png', 'mockup', 'الموقع على اللابتوب والموبايل', 'Laptop & mobile presentation'],
  ['Laptop Mockup.png', 'mockup', 'عرض اللابتوب', 'Laptop presentation'],
  ['iPhone 15 Pro Max Mockup.png', 'mockup', 'عرض الموبايل', 'Mobile presentation'],
  ['Laptop Screen.jpg', 'screen', 'واجهة الموقع — الكمبيوتر', 'Website — desktop screen'],
  ['iPhone 15 Pro Max Screen.jpg', 'screen', 'واجهة الموقع — الموبايل', 'Website — mobile screen'],
  ['Logo.png', 'logo', 'شعار المشروع', 'Project logo'],
  ['Logo White.png', 'logo', 'الشعار — النسخة البيضاء', 'Logo — white version'],
];
for (const [folderName, id] of stores) {
  const folder = `متاجر الكترونية/${folderName}`;
  const files = await readdir(join(source, folder));
  const client = clients.find((entry) => entry.id === id);
  const title = client?.name ?? { ar: 'أركاز', en: 'Archaz' };
  const gallery = [];
  for (const [index, [suffix, kind, ar, en]] of variants.entries()) {
    const file = files.find((name) => name.endsWith(` - ${suffix}`));
    if (!file) continue;
    gallery.push(await convert(folder, file, id, index + 1, kind, suffix === 'Logo White.png' ? 'dark' : 'light', { ar, en }));
  }
  digitalProjects.push({ id, category: client?.kind ?? 'website', title, description: { ar: `جولة بصرية في ${title.ar}، من واجهة الكمبيوتر إلى تجربة الموبايل، مع صور العرض والشعار.`, en: `A visual tour of ${title.en}, from desktop to mobile, with device presentations and logo artwork.` }, image: gallery[0], gallery, ...(client ? { url: client.url } : {}) });
}
await writeFile('content/projects.json', `${JSON.stringify(brandProjects, null, 2)}\n`);
await writeFile('content/digital-projects.json', `${JSON.stringify(digitalProjects, null, 2)}\n`);
console.log(JSON.stringify({ brands: brandProjects.length, stores: digitalProjects.length, images: imageCount, sourceMB: +(inputBytes / 1048576).toFixed(2), webMB: +(outputBytes / 1048576).toFixed(2) }, null, 2));
