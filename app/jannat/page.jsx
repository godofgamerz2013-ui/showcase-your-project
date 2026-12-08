"use client";

import { useMemo, useState } from "react";
import "./buywise.css";

const products = [
  {id:1,name:"Everyday ceramic vase",category:"Home",price:899,retailer:"Studio Living",tag:"Thoughtful pick",tone:"sage",emoji:"🏺",desc:"A simple sculptural accent for shelves and side tables.",rating:"4.8",shipping:49},
  {id:2,name:"Soft-knit lounge throw",category:"Home",price:1299,retailer:"The Cozy Edit",tag:"Best comfort",tone:"rose",emoji:"🧶",desc:"A soft layer for slow mornings and cosy evenings.",rating:"4.7",shipping:0},
  {id:3,name:"Minimal everyday tote",category:"Fashion",price:749,retailer:"Common Thread",tag:"Everyday essential",tone:"sand",emoji:"👜",desc:"A roomy, easy-to-style carryall for daily errands.",rating:"4.6",shipping:59},
  {id:4,name:"Desk light · warm glow",category:"Tech",price:1599,retailer:"Form & Function",tag:"Desk favourite",tone:"butter",emoji:"💡",desc:"A compact lamp with a warm, focused glow.",rating:"4.8",shipping:0},
  {id:5,name:"Botanical care set",category:"Beauty",price:999,retailer:"Kind Rituals",tag:"Gentle routine",tone:"sage",emoji:"🌿",desc:"A simple three-step self-care starter set.",rating:"4.5",shipping:40},
  {id:6,name:"Classic analog watch",category:"Fashion",price:2199,retailer:"Everyday Objects",tag:"Timeless style",tone:"rose",emoji:"⌚",desc:"A clean dial and versatile everyday silhouette.",rating:"4.7",shipping:0},
  {id:7,name:"Pour-over coffee kit",category:"Home",price:1199,retailer:"Slow Sunday",tag:"Little ritual",tone:"sand",emoji:"☕",desc:"A considered starter kit for your coffee corner.",rating:"4.9",shipping:50},
  {id:8,name:"Wireless earbuds case",category:"Tech",price:599,retailer:"Pocket Things",tag:"Small upgrade",tone:"butter",emoji:"🎧",desc:"A protective everyday case with a soft-touch finish.",rating:"4.4",shipping:35}
];

const categories = ["All","Home","Fashion","Tech","Beauty"];
const money = n => "₹" + Number(n || 0).toLocaleString("en-IN");

export default function BuyWise() {
  const [query,setQuery] = useState("");
  const [category,setCategory] = useState("All");
  const [sort,setSort] = useState("recommended");
  const [selected,setSelected] = useState([]);
  const [saved,setSaved] = useState([]);
  const [showCompare,setShowCompare] = useState(false);
  const [custom,setCustom] = useState({name:"",price:"",shipping:"0",coupon:"0",store:""});
  const [customItems,setCustomItems] = useState([]);
  const [showAdd,setShowAdd] = useState(false);
  const [notice,setNotice] = useState("");

  const visible = useMemo(() => {
    let list = [...products,...customItems].filter(p => (category === "All" || p.category === category) && (p.name+" "+p.category+" "+p.retailer).toLowerCase().includes(query.toLowerCase()));
    if(sort === "low") list.sort((a,b)=>a.price+a.shipping-b.price-b.shipping);
    if(sort === "high") list.sort((a,b)=>(b.price+b.shipping)-(a.price+a.shipping));
    return list;
  },[query,category,sort,customItems]);

  const chosen = [...products,...customItems].filter(p=>selected.includes(p.id));
  const total = p => Math.max(0,Number(p.price||0)+Number(p.shipping||0)-Number(p.coupon||0));
  function toggleCompare(id){
    setSelected(old => old.includes(id) ? old.filter(x=>x!==id) : old.length < 4 ? [...old,id] : old);
  }
  function addCustom(e){
    e.preventDefault();
    if(!custom.name.trim() || Number(custom.price)<=0){setNotice("Add a product name and a valid price.");return;}
    const item={...custom,id:"custom-"+Date.now(),price:Number(custom.price),shipping:Number(custom.shipping||0),coupon:Number(custom.coupon||0),retailer:custom.store||"Your entry",category:"Your list",tone:"sage",emoji:"✳",desc:"Added by you · manually entered details",rating:"—",tag:"Your comparison"};
    setCustomItems(old=>[...old,item]);setSelected(old=>old.length<4?[...old,item.id]:old);setCustom({name:"",price:"",shipping:"0",coupon:"0",store:""});setShowAdd(false);setNotice("Added to your comparison.");
  }
  function toggleSaved(id){setSaved(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);}
  function copySummary(){
    const summary=chosen.map(p=>p.name+" — "+money(total(p))+" (item "+money(p.price)+", delivery "+money(p.shipping)+", coupon −"+money(p.coupon||0)+")").join("\n");
    if(navigator.clipboard?.writeText){navigator.clipboard.writeText("BUYWISE COMPARISON\n"+summary);setNotice("Comparison copied.");}
    else setNotice("Clipboard is not available in this browser.");
  }

  return <main className="bw">
    <header className="bw-nav bw-wrap"><a className="bw-logo" href="#home">BUYWISE<span>.</span></a><nav><a href="#home">Home</a><a href="#explore">Explore</a><a href="#about">About</a></nav><a className="bw-nav-pill" href="#compare">Compare <span>{selected.length}</span></a></header>
    <section className="bw-hero bw-wrap" id="home">
      <div className="bw-hero-copy"><div className="bw-kicker"><span></span> A MORE THOUGHTFUL WAY TO SHOP</div><h1>Think before<br/>you <em>buy.</em></h1><p>Discover the things you love. Compare what matters. Choose with a little more confidence.</p><div className="bw-hero-actions"><a className="bw-button" href="#explore">Start exploring <span>↗</span></a><a className="bw-text-link" href="#compare">Compare your options ↓</a></div><div className="bw-proof"><span>✳ Curated finds</span><i></i><span>♡ Your shortlist</span><i></i><span>₹ Clear costs</span></div></div>
      <div className="bw-hero-art" aria-label="Decorative still life"><div className="bw-art-frame"><div className="bw-art-window"></div><div className="bw-vase vase-one"><span>✿</span></div><div className="bw-vase vase-two"></div><div className="bw-art-table"></div><div className="bw-art-flower flower-a">✿</div><div className="bw-art-flower flower-b">✿</div><div className="bw-art-flower flower-c">✿</div><div className="bw-art-stem"></div></div><div className="bw-sticker">buy less<br/>but better <span>♡</span></div></div>
      <div className="bw-hero-bottom">A smarter way to shop.</div>
    </section>
    <section className="bw-strip"><div className="bw-wrap"><span>DISCOVER WITH INTENTION</span><b>Good finds, less guesswork.</b><span>COMPARE THE DETAILS</span><b>Choose what feels right.</b></div></section>

    <section className="bw-explore bw-wrap" id="explore">
      <div className="bw-section-top"><div><div className="bw-kicker">01 / THE GOOD FINDS</div><h2>Explore a little.<br/><em>Find a lot.</em></h2><p>A few ideas to get you started. Search, browse, save, and build your shortlist.</p></div><div className="bw-demo-note">DEMO CATALOGUE <span>↗</span><small>Illustrative products & prices</small></div></div>
      <div className="bw-toolbar"><div className="bw-categories">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={category===c?"active":""}>{c}</button>)}</div><div className="bw-search-sort"><label className="bw-search"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search finds..." /></label><select value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort products"><option value="recommended">Recommended</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></div></div>
      <div className="bw-product-grid">{visible.map(p=><article className="bw-product" key={p.id}><div className={"bw-product-visual "+(p.tone||"sage")}><span className="bw-product-tag">{p.tag}</span><button className={"bw-heart "+(saved.includes(p.id)?"saved":"")} onClick={()=>toggleSaved(p.id)} aria-label="Save product">{saved.includes(p.id)?"♥":"♡"}</button><div className="bw-product-emoji">{p.emoji}</div><span className="bw-visual-caption">A LITTLE SOMETHING GOOD</span></div><div className="bw-product-info"><div className="bw-product-store">{p.retailer} <span>★ {p.rating}</span></div><h3>{p.name}</h3><p>{p.desc}</p><div className="bw-product-bottom"><strong>{money(p.price)}</strong><button className={selected.includes(p.id)?"chosen":""} onClick={()=>toggleCompare(p.id)}>{selected.includes(p.id)?"Added ✓":"+ Compare"}</button></div></div></article>)}</div>
      {visible.length===0&&<div className="bw-no-results">No finds match that search. Try another word or category.</div>}
      <p className="bw-disclaimer">Product names, ratings, retailers and prices shown here are illustrative demo content, not live offers or verified reviews.</p>
    </section>

    <section className="bw-compare-section" id="compare"><div className="bw-wrap bw-compare-layout"><div><div className="bw-kicker">02 / MAKE THE CALL</div><h2>Same need.<br/><em>Clearer choice.</em></h2><p>Add products from Explore or enter options you found elsewhere. BuyWise adds item price and delivery, then subtracts your coupon to show the total you would pay.</p><button className="bw-outline-button" onClick={()=>setShowAdd(true)}>＋ Add your own option</button><div className="bw-compare-tip">A good comparison starts with the same product, size and variant.</div></div><div className="bw-compare-card"><div className="bw-compare-card-head"><div><span>YOUR SHORTLIST</span><h3>Compare the total.</h3></div><span className="bw-count">{chosen.length} / 4</span></div>{chosen.length===0?<div className="bw-compare-empty"><div>♡</div><b>Your shortlist starts here.</b><p>Add up to four options to compare their final costs side by side.</p><a href="#explore">Explore products ↑</a></div>:<><div className="bw-compare-table">{chosen.map(p=><div className="bw-compare-row" key={p.id}><div className="bw-compare-item"><span>{p.emoji}</span><div><b>{p.name}</b><small>{p.retailer}</small></div></div><div className="bw-compare-cost"><b>{money(total(p))}</b><small>{money(p.price)} + {money(p.shipping)} delivery − {money(p.coupon||0)} coupon</small></div><button className="bw-remove" onClick={()=>toggleCompare(p.id)} aria-label="Remove">×</button></div>)}</div><div className="bw-total-row"><span>Lowest entered total</span><b>{money(Math.min(...chosen.map(total)))}</b></div><button className="bw-copy-button" onClick={copySummary}>Copy comparison details ↗</button></>}</div></div></section>

    <section className="bw-how bw-wrap" id="about"><div className="bw-kicker">03 / THE BUYWISE WAY</div><div className="bw-how-heading"><h2>Less impulse.<br/><em>More intention.</em></h2><p>Shopping should feel exciting, not overwhelming. Keep the important details together and make the call that works for you.</p></div><div className="bw-steps"><article><span>01</span><div>⌕</div><h3>Discover</h3><p>Explore ideas and find options that fit what you need.</p></article><article><span>02</span><div>⇄</div><h3>Compare</h3><p>Look beyond the sticker price. Add delivery and coupons.</p></article><article><span>03</span><div>♡</div><h3>Choose wisely</h3><p>Save your favourites and choose at your own pace.</p></article></div></section>
    <footer className="bw-footer"><div className="bw-wrap bw-footer-inner"><a className="bw-logo" href="#home">BUYWISE<span>.</span></a><span>Think before you buy. Choose what matters.</span><a href="#home">Back to top ↑</a></div><small>Demo experience · Prices and listings are illustrative only.</small></footer>

    {selected.length>0&&<button className="bw-floating-compare" onClick={()=>{setShowCompare(true);document.getElementById("compare")?.scrollIntoView({behavior:"smooth"});}}>Compare shortlist <span>{selected.length}</span> ↗</button>}
    {showAdd&&<div className="bw-modal-backdrop" onClick={()=>setShowAdd(false)}><form className="bw-modal" onClick={e=>e.stopPropagation()} onSubmit={addCustom}><button type="button" className="bw-modal-close" onClick={()=>setShowAdd(false)}>×</button><div className="bw-kicker">ADD AN OPTION</div><h3>Bring your own find.</h3><p>Enter the details from a retailer listing. BuyWise will calculate the total from what you provide.</p><label>Product name<input required value={custom.name} onChange={e=>setCustom({...custom,name:e.target.value})} placeholder="e.g. Linen table lamp"/></label><label>Retailer / seller<input value={custom.store} onChange={e=>setCustom({...custom,store:e.target.value})} placeholder="Where did you find it?"/></label><div className="bw-modal-fields"><label>Item price (₹)<input type="number" min="1" required value={custom.price} onChange={e=>setCustom({...custom,price:e.target.value})}/></label><label>Delivery (₹)<input type="number" min="0" value={custom.shipping} onChange={e=>setCustom({...custom,shipping:e.target.value})}/></label><label>Coupon discount (₹)<input type="number" min="0" value={custom.coupon} onChange={e=>setCustom({...custom,coupon:e.target.value})}/></label></div><button className="bw-button bw-modal-submit">Add to comparison ↗</button></form></div>}
    {notice&&<div className="bw-toast" role="status">{notice}<button onClick={()=>setNotice("")}>×</button></div>}
  </main>;
}
