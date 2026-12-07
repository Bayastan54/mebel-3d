export const categories = ['Все товары', 'Кресла', 'Столы', 'Освещение', 'Хранение'] as const;
export type Category = typeof categories[number];
export type Product = { id: string; category: Category; name: string; title: string; emphasis: string; description: string; price: number; size: string; material: string; detail: string; colorLabel: string; colors: {name:string;value:string}[]; accent: string };
const palette=[{name:'Песочный',value:'#b7a27c'},{name:'Оливковый',value:'#71785b'},{name:'Терракотовый',value:'#ad7058'}];
export const products: Product[] = [
 {id:'chair',category:'Кресла',name:'Кресло «Линия 01»',title:'Место для',emphasis:'паузы.',description:'Чёткий силуэт, мягкое сиденье и тёплый оттенок дерева. Небольшое пространство, которое принадлежит только вам.',price:18900,size:'77 × 64 × 105 см',material:'Дерево',detail:'Тканевая обивка',colorLabel:'Цвет обивки',colors:palette,accent:'Fabric'},
 {id:'table',category:'Столы',name:'Стол «Круг»',title:'Ближе к',emphasis:'друг другу.',description:'Круглый журнальный стол для книг, чашки кофе и неспешных разговоров. Устойчивые деревянные ножки и лаконичная столешница.',price:12500,size:'80 × 80 × 42 см',material:'Дерево',detail:'Круглая столешница',colorLabel:'Цвет столешницы',colors:palette,accent:'Accent'},
 {id:'lamp',category:'Освещение',name:'Торшер «Тихий свет»',title:'Тепло в',emphasis:'каждом вечере.',description:'Напольный светильник с широким абажуром для уютного уголка чтения. Тонкая стойка и устойчивое круглое основание.',price:7900,size:'45 × 45 × 150 см',material:'Металл',detail:'Тканевый абажур',colorLabel:'Цвет абажура',colors:palette,accent:'Accent'},
 {id:'cabinet',category:'Хранение',name:'Шкаф «Порядок»',title:'Всё на',emphasis:'своём месте.',description:'Компактный двухдверный шкаф для вещей, которые хочется держать под рукой. Деревянный корпус и простые металлические ручки.',price:24900,size:'90 × 40 × 140 см',material:'Дерево',detail:'Две распашные двери',colorLabel:'Цвет фасадов',colors:palette,accent:'Accent'},
];
export const priceText=(price:number)=>new Intl.NumberFormat('ru-RU').format(price);
