import {StrictMode,useState,type CSSProperties} from 'react';
import {createRoot} from 'react-dom/client';
import {Viewer} from './Viewer';
import {categories,products,priceText,type Category,type Product} from './products';
import './style.css';
function App(){
 const [category,setCategory]=useState<Category>('Все товары');
 const [product,setProduct]=useState(products[0]);
 const [colors,setColors]=useState<Record<string,number>>({});
 const selected=colors[product.id]??0;
 const filtered=products.filter(p=>category==='Все товары'||p.category===category);
 const choose=(p:Product)=>{setProduct(p);document.getElementById('showroom')?.scrollIntoView({block:'start'});};
 const filter=(value:Category)=>{setCategory(value);if(value!=='Все товары')setProduct(products.find(p=>p.category===value)!);};
 return <>
 <header className="navbar"><a className="brand" href="#showroom" onClick={()=>{setCategory('Все товары');setProduct(products[0]);}}>Мебель <span>3D</span></a>
 <nav aria-label="Основная навигация">{categories.map(c=><a key={c} href="#catalog" className={category===c?'active':''} aria-current={category===c?'true':undefined} onClick={()=>filter(c)}>{c}</a>)}</nav><a className="about-link" href="#about">О проекте ↗</a></header>
 <main className="page"><nav className="breadcrumbs" aria-label="Категория"><a href="#catalog" onClick={()=>setCategory('Все товары')}>Коллекция</a><span>/</span>{product.category}<span>/</span>{product.name}</nav>
 <section id="showroom" className="product-card" aria-label="Шоурум выбранного товара"><Viewer product={product} color={product.colors[selected].value}/>
 <section className="product-info" aria-live="polite"><p className="eyebrow">ТИШИНА В ДЕТАЛЯХ</p><h1>{product.title}<br/><em>{product.emphasis}</em></h1>
 <div className="product-title"><h2>{product.name}</h2><span>0{products.indexOf(product)+1} / 04</span></div>
 <p className="description">{product.description}</p><p className="price">{priceText(product.price)} <span>сом</span></p>
 <div className="color-label">{product.colorLabel}<span>{product.colors[selected].name}</span></div>
 <div className="swatches" role="group" aria-label={product.colorLabel}>{product.colors.map((c,i)=><button key={c.name} className={selected===i?'selected':''} style={{'--swatch':c.value} as CSSProperties} aria-label={c.name} aria-pressed={selected===i} onClick={()=>setColors({...colors,[product.id]:i})}/>)}</div>
 <dl className="specs"><div><dt>Габариты, Ш × Г × В</dt><dd>{product.size}</dd></div><div><dt>Основание</dt><dd>{product.material}</dd></div><div><dt>Особенности</dt><dd>{product.detail}</dd></div></dl>
 <div className="view-note"><span>↗</span><div>Рассмотрите со всех сторон.<p>Вращайте модель мышью или касанием.</p></div></div>
 </section></section>
 <section id="catalog" className="catalog" aria-labelledby="catalog-title"><div className="section-heading"><div><p className="eyebrow">ДЛЯ ВАШЕГО ДОМА</p><h2 id="catalog-title">Коллекция</h2></div><span>{filtered.length} из {products.length} товаров</span></div>
 <div className="category-filters" role="group" aria-label="Фильтр категорий">{categories.map(c=><button key={c} aria-pressed={category===c} onClick={()=>filter(c)}>{c}</button>)}</div>
 <div className="catalog-grid">{filtered.map(p=><button className={`catalog-card ${p.id===product.id?'chosen':''}`} key={p.id} onClick={()=>choose(p)} aria-label={`Посмотреть в 3D: ${p.name}`} aria-pressed={p.id===product.id}><div className="thumbnail"><img loading="lazy" src={`${import.meta.env.BASE_URL}previews/${p.id}.svg`} alt=""/><span>Смотреть в 3D ↗</span></div><div className="card-caption"><span className="card-category">{p.category}</span><h3>{p.name}</h3><span>{priceText(p.price)} сом</span></div></button>)}</div>
 </section>
 <section id="about" className="about"><p className="eyebrow">О ПРОЕКТЕ</p><h2>Вещи, которые можно рассмотреть.</h2><p>Учебный 3D-шоурум мебели и предметов интерьера. Выберите товар в коллекции, поверните его мышью или касанием, приблизьте и подберите цвет.</p><p>Автор проекта: <strong>Суйуналы уулу Баястан</strong></p></section>
 <footer>Мебель 3D · Суйуналы уулу Баястан <a href="#showroom">Наверх ↑</a></footer></main></>;
}
createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>);
