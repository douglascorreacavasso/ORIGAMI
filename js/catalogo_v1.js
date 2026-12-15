(function(){
"use strict";
function normalizarCatalogo(x){return String(x==null?"":x).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();}
function combinaCatalogo(m,termos,mascaras){if(!termos.length)return true;var d=m.tipo==="masc"&&mascaras&&mascaras[m.mid],f=d&&d.fam||{},s=normalizarCatalogo([m.n,m.cat,m.dif,m.recursos,m.tipo,m.id,f.nome,f.cat].concat((f.var||[]).map(function(v){return v.nome;}),(f.pecas||[]).map(function(p){return p.nome;})).join(" "));return termos.every(function(t){return s.indexOf(t)>=0;});}
function filtrarCatalogo(L,q,grupo,categoria,grupoDe,mascaras){var termos=normalizarCatalogo(q).split(" ").filter(Boolean);return L.filter(function(m){return (grupo==="todos"||grupoDe(m)===grupo)&&(!categoria||m.cat===categoria)&&combinaCatalogo(m,termos,mascaras);});}
function categoriasCatalogo(L,grupo,grupoDe){return Array.from(new Set(L.filter(function(m){return grupo==="todos"||grupoDe(m)===grupo;}).map(function(m){return m.cat;}).filter(Boolean))).sort(function(a,b){return a.localeCompare(b,"pt-BR");});}
window.catalogoV1={normalizar:normalizarCatalogo,filtrar:filtrarCatalogo,categorias:categoriasCatalogo};
}());
