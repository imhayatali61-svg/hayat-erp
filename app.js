const http=require('http');const fs=require('fs');const path=require('path');
const PORT=process.env.PORT||3000;
const DB=path.join(__dirname,'database.json');
let db={users:[],customers:[],products:[],sales:[]};
if(fs.existsSync(DB)){try{db=JSON.parse(fs.readFileSync(DB,'utf8'));}catch(e){}}
function save(){fs.writeFileSync(DB,JSON.stringify(db,null,2));}save();
function json(res,d){res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(d));}
const html=`<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font-family:Arial;background:#f1f5f9;margin:0}header{background:#0b3b6e;color:#fff;padding:15px;text-align:center}.box{background:#fff;margin:12px;padding:18px;border-radius:12px}input,select,button{width:100%;padding:12px;margin:6px 0;border-radius:8px;border:1px solid #ccc;box-sizing:border-box}button{background:#0b3b6e;color:#fff;border:none;font-weight:bold}.green{background:#16a34a}.red{background:#dc2626;width:auto;padding:6px 12px}.stats{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px}.stat{color:#fff;padding:16px;border-radius:12px;text-align:center}.stat b{font-size:22px;display:block}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ddd;padding:7px}th{background:#0b3b6e;color:#fff}</style></head><body>
<header><h2>Hayat Digital ERP</h2></header>
<div class="stats"><div class="stat" style="background:#0b3b6e">Total Sales<b id="s1">Rs 0</b></div><div class="stat" style="background:#16a34a">Orders<b id="s2">0</b></div><div class="stat" style="background:#7c3aed">Customers<b id="s3">0</b></div><div class="stat" style="background:#ea580c">Products<b id="s4">0</b></div></div>
<div class="box"><h3>Register / Login</h3><input id="uname" placeholder="Name"><input id="uemail" placeholder="Email"><input id="upass" type="password" placeholder="Password"><button onclick="reg()">Register</button><button class="green" onclick="log()">Login</button><p id="msg"></p></div>
<div class="box"><h3>Add Customer</h3><input id="cname" placeholder="Name"><input id="cphone" placeholder="Phone"><button onclick="addC()">Add Customer</button><div id="clist"></div></div>
<div class="box"><h3>Add Product</h3><input id="pname" placeholder="Name"><input id="pprice" type="number" placeholder="Price"><button onclick="addP()">Add Product</button><div id="plist"></div></div>
<div class="box"><h3>Invoice</h3><select id="sc"></select><select id="sp"></select><input id="qty" type="number" value="1"><button onclick="sale()">Create Invoice</button><div id="inv"></div><h4>All Sales</h4><div id="slist"></div></div>
<script>
function el(i){return document.getElementById(i);}
var C=[],P=[];
function post(u,d){return fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).then(function(r){return r.json();});}
function get(u){return fetch(u).then(function(r){return r.json();});}
function reg(){post('/api/register',{name:el('uname').value,email:el('uemail').value,password:el('upass').value}).then(function(d){el('msg').innerText=d.message||d.error;});}
function log(){post('/api/login',{email:el('uemail').value,password:el('upass').value}).then(function(d){el('msg').innerText=d.message||d.error;});}
function addC(){post('/api/customers',{name:el('cname').value,phone:el('cphone').value}).then(load);}
function addP(){post('/api/products',{name:el('pname').value,price:Number(el('pprice').value)}).then(load);}
function del(t,id){if(confirm('Delete?'))post('/api/delete',{type:t,id:id}).then(load);}
function sale(){var p=P.find(function(x){return x.id==el('sp').value;});var c=C.find(function(x){return x.id==el('sc').value;});if(!p||!c)return alert('Customer/Product add karo');var q=Number(el('qty').value),total=p.price*q;post('/api/sales',{qty:q,total:total}).then(function(){el('inv').innerHTML='<div style="border:2px solid #0b3b6e;padding:15px;margin-top:10px"><h3 style="text-align:center;color:#0b3b6e">Hayat Digital Solutions</h3><p>Customer: '+c.name+'<br>Product: '+p.name+'<br>Qty: '+q+'</p><h3 style="color:#16a34a">Total: Rs '+total+'</h3><button onclick="window.print()">Print</button></div>';load();});}
function load(){
get('/api/customers').then(function(d){C=d;el('s3').innerText=d.length;el('clist').innerHTML='<table><tr><th>Name</th><th>Phone</th><th>X</th></tr>'+d.map(function(c){return '<tr><td>'+c.name+'</td><td>'+c.phone+'</td><td><button class="red" onclick="del(\'customers\','+c.id+')">X</button></td></tr>';}).join('')+'</table>';el('sc').innerHTML=d.map(function(c){return '<option value="'+c.id+'">'+c.name+'</option>';}).join('');});
get('/api/products').then(function(d){P=d;el('s4').innerText=d.length;el('plist').innerHTML='<table><tr><th>Name</th><th>Price</th><th>X</th></tr>'+d.map(function(p){return '<tr><td>'+p.name+'</td><td>Rs '+p.price+'</td><td><button class="red" onclick="del(\'products\','+p.id+')">X</button></td></tr>';}).join('')+'</table>';el('sp').innerHTML=d.map(function(p){return '<option value="'+p.id+'">'+p.name+' Rs '+p.price+'</option>';}).join('');});
get('/api/sales').then(function(d){el('s1').innerText='Rs '+d.reduce(function(a,s){return a+Number(s.total);},0);el('s2').innerText=d.length;el('slist').innerHTML='<table><tr><th>Total</th><th>X</th></tr>'+d.map(function(s){return '<tr><td>Rs '+s.total+'</td><td><button class="red" onclick="del(\'sales\','+s.id+')">X</button></td></tr>';}).join('')+'</table>';});
}
load();
<\/script></body></html>`;

http.createServer(function(req,res){
if(req.url==='/'){res.writeHead(200,{'Content-Type':'text/html'});return res.end(html);}
if(req.method==='GET')return json(res,db[req.url.split('/')[2]]||[]);
let b='';req.on('data',function(c){b+=c;});req.on('end',function(){
let d={};try{d=JSON.parse(b||'{}');}catch(e){}
if(req.url==='/api/register'){if(db.users.find(function(u){return u.email===d.email;}))return json(res,{error:'Email already exists'});db.users.push({id:Date.now(),name:d.name,email:d.email,password:d.password});save();return json(res,{message:'Registered successfully'});}
if(req.url==='/api/login'){var u=db.users.find(function(u){return u.email===d.email&&u.password===d.password;});return json(res,u?{message:'Login Successful'}:{error:'Wrong email/password'});}
if(req.url==='/api/delete')db[d.type]=db[d.type].filter(function(x){return x.id!=d.id;});
else if(req.url==='/api/customers')db.customers.push({id:Date.now(),name:d.name,phone:d.phone});
else if(req.url==='/api/products')db.products.push({id:Date.now(),name:d.name,price:d.price});
else if(req.url==='/api/sales')db.sales.push({id:Date.now(),qty:d.qty,total:d.total});
save();json(res,{message:'OK'});
});
}).listen(PORT,function(){console.log('Server running at http://localhost:'+PORT);});