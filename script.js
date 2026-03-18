/* ── TABS ── */
  function showCat(id, btn) {
    document.querySelectorAll('.cat-section').forEach(function(el){ el.classList.remove('visible'); });
    document.querySelectorAll('.tab-btn').forEach(function(b){ b.classList.remove('active'); });
    document.getElementById('cat-' + id).classList.add('visible');
    btn.classList.add('active');
  }

  /* ── DESABILITA BOTÕES WA NA TERÇA ── */
  (function() {
    if (!isTerca()) return;
    var ids = ['btnWaDireto', 'btnWaPedido', 'btnWaFloat'];
    ids.forEach(function(id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.classList.add('wa-btn-disabled');
      el.removeAttribute('href');
      el.setAttribute('title', 'Fechado às terças-feiras!');
      el.addEventListener('click', function(e) {
        e.preventDefault();
        document.getElementById('tercaOverlay').classList.add('open');
      });
    });
  })();

  /* ── PROMOÇÃO DE QUARTA ── */
  (function() {
    if (isQuarta()) {
      var hero = document.getElementById('promoBannerHero');
      if (hero) hero.style.display = 'block';
      var modal = document.getElementById('promoQuarta');
      if (modal) modal.style.display = 'block';
      // Update price label with promo hint
      var p35 = document.getElementById('price35');
      if (p35) p35.innerHTML = 'R$ 30,00 <span style="font-size:.7rem;color:#e8000d;display:block;">2x = R$ 45,00</span>';
    }
  })();

  /* ── GUITARRA SEGUE O CURSOR ── */
  (function() {
    var box  = document.querySelector('.sobre-img-box');
    var star = document.querySelector('.emoji-big');
    if (!box || !star) return;
    var targetX = 50, targetY = 50, curX = 50, curY = 50;
    var inside = false;
    box.addEventListener('mouseenter', function(){ inside = true; });
    box.addEventListener('mouseleave', function(){ inside = false; targetX = 50; targetY = 50; });
    box.addEventListener('mousemove', function(e) {
      var r = box.getBoundingClientRect();
      targetX = ((e.clientX - r.left) / r.width)  * 100;
      targetY = ((e.clientY - r.top)  / r.height) * 100;
    });
    function loop() {
      var speed = inside ? 0.18 : 0.06;
      curX += (targetX - curX) * speed;
      curY += (targetY - curY) * speed;
      star.style.left = curX + '%';
      star.style.top  = curY + '%';
      requestAnimationFrame(loop);
    }
    loop();
  })();

  /* ── TAMANHO PICKER ── */
  var pendingItem  = null;
  var selectedSize = null;

  function addToCart(name, emoji) {
    pendingItem  = { name: name, emoji: emoji };
    selectedSize = null;
    document.getElementById('sizePizzaEmoji').textContent = emoji;
    document.getElementById('sizePizzaName').textContent  = name;
    document.getElementById('sizeOpt35').classList.remove('selected');
    document.getElementById('sizeOpt20').classList.remove('selected');
    document.getElementById('btnSizeConfirm').disabled = true;
    document.getElementById('sizeOverlay').classList.add('open');
  }

  function selectSize(size) {
    selectedSize = size;
    document.getElementById('sizeOpt35').classList.toggle('selected', size === '35cm');
    document.getElementById('sizeOpt20').classList.toggle('selected', size === '20cm');
    document.getElementById('btnSizeConfirm').disabled = false;
  }

  function confirmSize() {
    if (!pendingItem || !selectedSize) return;
    var name  = pendingItem.name;
    var emoji = pendingItem.emoji;
    var existing = cart.filter(function(i){ return i.name === name && i.size === selectedSize; })[0];
    if (existing) { existing.qty++; } else { cart.push({ name: name, emoji: emoji, size: selectedSize, qty: 1 }); }
    updateCartUI();
    showToast(name + ' (' + selectedSize + ') adicionada!');
    document.getElementById('sizeOverlay').classList.remove('open');
    pendingItem  = null;
    selectedSize = null;
  }

  function cancelSize() {
    document.getElementById('sizeOverlay').classList.remove('open');
    pendingItem  = null;
    selectedSize = null;
  }

  /* ── CARRINHO ── */
  var cart = [];
  var addrStreet = '';

  function updateCartUI() {
    var total = cart.reduce(function(s,i){ return s + i.qty; }, 0);
    document.getElementById('cartCount').textContent  = total;
    document.getElementById('cartLabel').textContent  = total === 1 ? '1 pizza' : total + ' pizzas';
    document.getElementById('cartFloat').classList.toggle('visible', total > 0);
    renderCartItems();
    updateResumo();
  }

  function renderCartItems() {
    var container = document.getElementById('cartItems');
    var empty     = document.getElementById('cartEmpty');
    if (cart.length === 0) { empty.style.display = 'block'; container.innerHTML = ''; return; }
    empty.style.display = 'none';
    container.innerHTML = cart.map(function(item, idx) {
      return '<div class="cart-item">'
        + '<div class="cart-item-emoji">' + item.emoji + '</div>'
        + '<div class="cart-item-info">'
          + '<div class="cart-item-name">' + item.name + '</div>'
          + '<div class="size-select">'
            + '<button class="size-btn ' + (item.size==='35cm'?'active':'') + '" onclick="changeSize(' + idx + ',\'35cm\')">35cm</button>'
            + '<button class="size-btn ' + (item.size==='20cm'?'active':'') + '" onclick="changeSize(' + idx + ',\'20cm\')">20cm</button>'
          + '</div>'
        + '</div>'
        + '<div class="cart-item-qty">'
          + '<button class="qty-btn" onclick="changeQty(' + idx + ',-1)">&#x2212;</button>'
          + '<span class="qty-num">' + item.qty + '</span>'
          + '<button class="qty-btn" onclick="changeQty(' + idx + ',1)">+</button>'
        + '</div>'
      + '</div>';
    }).join('');
  }

  function changeSize(idx, size) {
    var same = -1;
    for (var i = 0; i < cart.length; i++) {
      if (cart[i].name === cart[idx].name && cart[i].size === size && i !== idx) { same = i; break; }
    }
    if (same !== -1) { cart[same].qty += cart[idx].qty; cart.splice(idx, 1); }
    else { cart[idx].size = size; }
    updateCartUI();
  }

  function changeQty(idx, delta) {
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    updateCartUI();
  }

  function limparCarrinho() {
    cart = [];
    addrStreet = '';
    ['cepInput','addrNum','addrComp','cartName','cartObs'].forEach(function(id){
      var el = document.getElementById(id); if (el) el.value = '';
    });
    document.getElementById('addrFound').style.display   = 'none';
    document.getElementById('addrNumRow').style.display  = 'none';
    updateCartUI();
  }

  function getDiaRondonia() {
    var now = new Date();
    var rondonia = new Date(now.toLocaleString('en-US', { timeZone: 'America/Porto_Velho' }));
    return rondonia.getDay(); // 0=dom,1=seg,2=ter,3=qua,4=qui,5=sex,6=sab
  }

  function isTerca() { return getDiaRondonia() === 2; }
  function isQuarta() { return getDiaRondonia() === 3; }

  function openCart() {
    if (isTerca()) {
      document.getElementById('tercaOverlay').classList.add('open');
      return;
    }
    document.getElementById('cartOverlay').classList.add('open');
  }
  function closeCart() { document.getElementById('cartOverlay').classList.remove('open'); }
  function closeTerca() { document.getElementById('tercaOverlay').classList.remove('open'); }
  function handleOverlayClick(e) { if (e.target === document.getElementById('cartOverlay')) closeCart(); }

  function showToast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(function(){ t.classList.remove('show'); }, 2200);
  }

  /* ── CEP ── */
  function formatCep(input) {
    var v = input.value.replace(/[^0-9]/g, '').slice(0,8);
    if (v.length > 5) v = v.slice(0,5) + '-' + v.slice(5);
    input.value = v;
  }

  /* ── TAXA DE ENTREGA ── */
  // Coordenadas Rock Pizza — Rua Benedito Inocêncio 7244, Três Marias, Porto Velho-RO
  var PIZZARIA_LAT = -8.7612;
  var PIZZARIA_LNG = -63.8735;
  var taxaEntrega  = 0;

  function haversine(lat1, lon1, lat2, lon2) {
    var R = 6371;
    var dLat = (lat2-lat1)*Math.PI/180;
    var dLon = (lon2-lon1)*Math.PI/180;
    var a = Math.sin(dLat/2)*Math.sin(dLat/2)
          + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)
          * Math.sin(dLon/2)*Math.sin(dLon/2);
    return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
  }

  function calcTaxa(lat, lng) {
    var dist = haversine(PIZZARIA_LAT, PIZZARIA_LNG, lat, lng);
    var taxa = dist <= 5 ? 0 : Math.ceil(dist - 5) * 1;
    return { dist: dist.toFixed(1), taxa: taxa };
  }

  function brl(v) { return 'R$ ' + v.toFixed(2).replace('.', ','); }

  function showTaxaBox(dist, taxa) {
    var box = document.getElementById('taxaBox');
    box.style.display = 'block';
    if (taxa === 0) {
      box.className = 'taxa-gratis';
      box.innerHTML = '✓ Entrega gratis! Voce esta a ' + dist + ' km da pizzaria.';
    } else {
      box.className = 'taxa-cobrada';
      box.innerHTML = 'Distancia: ' + dist + ' km &nbsp;|&nbsp; Taxa de entrega: <strong>' + brl(taxa) + '</strong>';
    }
    updateResumo();
  }

  function updateResumo() {
    if (cart.length === 0) { document.getElementById('resumoBox').style.display = 'none'; return; }
    var preco20 = 12.00;
    var subtotal = 0;
    var linhas = '';

    // Conta total de pizzas 35cm no carrinho
    var total35 = cart.reduce(function(s, i) { return s + (i.size === '35cm' ? i.qty : 0); }, 0);
    // Na quarta: pares de 35cm saem por R$45 (R$22,50 cada), as ímpares pagam R$30
    var pares35    = isQuarta() ? Math.floor(total35 / 2) : 0;
    var impares35  = total35 - (pares35 * 2);
    var desconto35 = pares35 * (60.00 - 45.00); // economia: 2x30=60 → 45 = R$15 por par

    cart.forEach(function(item) {
      var unit  = item.size === '35cm' ? 30.00 : preco20;
      var total = unit * item.qty;
      subtotal += total;
      linhas += item.qty + 'x ' + item.name + ' (' + item.size + ') = ' + brl(total) + '<br>';
    });

    // Aplica desconto da promoção de quarta
    if (pares35 > 0) {
      subtotal -= desconto35;
      linhas += '<span style="color:#25d366;">Promo Quarta: ' + pares35 + ' par(es) 35cm = ' + brl(pares35 * 45) + ' (-' + brl(desconto35) + ')</span><br>';
    }

    var totalFinal = subtotal + taxaEntrega;
    var resumoItens = document.getElementById('resumoItens');
    var resumoTotal = document.getElementById('resumoTotal');
    var resumoBox   = document.getElementById('resumoBox');
    if (resumoItens && resumoTotal && resumoBox) {
      resumoItens.innerHTML = linhas;
      if (taxaEntrega > 0) {
        resumoItens.innerHTML += 'Taxa de entrega: ' + brl(taxaEntrega) + '<br>';
      }
      resumoTotal.textContent = 'Total estimado: ' + brl(totalFinal);
      resumoBox.style.display = 'block';
    }
  }

  function buscarCep() {
    var raw = document.getElementById('cepInput').value.replace(/[^0-9]/g,'');
    if (raw.length !== 8) { showToast('Digite um CEP valido (8 digitos)'); return; }
    var btn = document.getElementById('btnCep');
    btn.disabled = true; btn.textContent = '...';
    taxaEntrega = 0;
    document.getElementById('taxaBox').style.display = 'none';
    document.getElementById('resumoBox').style.display = 'none';

    fetch('https://viacep.com.br/ws/' + raw + '/json/')
      .then(function(res){ return res.json(); })
      .then(function(data) {
        if (data.erro) {
          showToast('CEP nao encontrado. Verifique e tente novamente.');
          btn.disabled = false; btn.textContent = 'Buscar'; return;
        }
        var street = data.logradouro || '';
        var bairro = data.bairro     || '';
        var cidade = data.localidade || '';
        addrStreet = street + (bairro ? ', '+bairro : '') + (cidade ? ' - '+cidade : '');

        document.getElementById('addrFound').textContent   = addrStreet;
        document.getElementById('addrFound').style.display = 'block';
        document.getElementById('addrNumRow').style.display = 'flex';
        document.getElementById('addrNum').focus();

        // Usa lat/lng direto do ViaCEP quando disponível, senão usa ibge code
        // A melhor alternativa gratuita sem CORS: brasil.io ou calcula por cidade
        var lat = parseFloat(data.ibge ? data.ibge : '0');

        // Tenta buscar coords via API pública do IBGE (municipio)
        if (data.ibge) {
          fetch('https://servicodados.ibge.gov.br/api/v1/localidades/municipios/' + data.ibge)
            .then(function(r){ return r.json(); })
            .then(function(mun) {
              // IBGE não tem coordenadas diretas, usa nominatim com cidade+estado
              var busca = encodeURIComponent((data.localidade||'') + ', ' + (data.uf||'') + ', Brasil');
              return fetch('https://nominatim.openstreetmap.org/search?q=' + busca + '&format=json&limit=1&accept-language=pt');
            })
            .then(function(r){ return r.json(); })
            .then(function(geo) {
              if (geo && geo.length > 0) {
                var result = calcTaxa(parseFloat(geo[0].lat), parseFloat(geo[0].lon));
                taxaEntrega = result.taxa;
                showTaxaBox(result.dist, result.taxa);
              } else {
                showTaxaSemCoords();
              }
            })
            .catch(function(){ showTaxaSemCoords(); });
        } else {
          showTaxaSemCoords();
        }
        btn.disabled = false; btn.textContent = 'Buscar';
      })
      .catch(function(){
        showToast('Erro ao buscar CEP. Tente novamente.');
        btn.disabled = false; btn.textContent = 'Buscar';
      });
  }

  function showTaxaSemCoords() {
    taxaEntrega = 0;
    var box = document.getElementById('taxaBox');
    box.style.display = 'block';
    box.className = 'taxa-cobrada';
    box.innerHTML = '⚠️ Calcule a taxa pelo WhatsApp ao confirmar o pedido.';
    updateResumo();
  }

  /* ── FINALIZAR PEDIDO ── */
  function finalizarPedido() {
    if (cart.length === 0) { showToast('Adicione pelo menos uma pizza!'); return; }
    var name = document.getElementById('cartName').value.trim();
    if (!name) { document.getElementById('cartName').focus(); showToast('Digite seu nome para continuar!'); return; }
    var cep = document.getElementById('cepInput').value.trim();
    var num = document.getElementById('addrNum').value.trim();
    if (!cep || !addrStreet) { document.getElementById('cepInput').focus(); showToast('Informe o CEP do endereco!'); return; }
    if (!num) { document.getElementById('addrNum').focus(); showToast('Informe o numero do endereco!'); return; }
    var comp = document.getElementById('addrComp').value.trim();
    var obs  = document.getElementById('cartObs').value.trim();
    var endereco = addrStreet + ', ' + num;
    if (comp) endereco += ' - ' + comp;
    endereco += ' | CEP: ' + document.getElementById('cepInput').value;
    var msg = 'Ola! Quero fazer um pedido na Rock Pizza\n\n';
    msg += 'Nome: ' + name + '\n\n';
    msg += 'Pedido:\n';
    cart.forEach(function(item){ msg += '- ' + item.qty + 'x ' + item.name + ' (' + item.size + ')\n'; });
    msg += '\nEndereco: ' + endereco;
    if (taxaEntrega > 0) {
      msg += '\nTaxa de entrega: R$ ' + taxaEntrega.toFixed(2).replace('.', ',');
    } else {
      msg += '\nTaxa de entrega: Gratis';
    }
    if (obs) msg += '\nObservacoes: ' + obs;
    msg += '\n\nAguardo confirmacao!';
    window.open('https://wa.me/5569993043807?text=' + encodeURIComponent(msg), '_blank');
    closeCart();
  }