/* 
  Réveillon Mil Sorrisos 2027
  Lógica do Front-end (Interatividade & Scroll)
*/

document.addEventListener('DOMContentLoaded', () => {

  // 1. MENU MOBILE (HAMBÚRGUER)
  const navbar = document.querySelector('.main-navbar');
  const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
  const navLinks = document.querySelectorAll('.nav-item, .btn-nav');

  if (mobileMenuBtn && navbar) {
    mobileMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      navbar.classList.toggle('mobile-open');
    });

    // Fechar menu ao clicar em um link
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navbar.classList.remove('mobile-open');
      });
    });

    // Fechar menu ao clicar fora do menu
    document.addEventListener('click', (e) => {
      if (!navbar.contains(e.target) && navbar.classList.contains('mobile-open')) {
        navbar.classList.remove('mobile-open');
      }
    });
  }


  // 2. MUDANÇA NO MENU AO ROLAR A PÁGINA (SCROLL HEADER STATE)
  const handleNavbarScroll = () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
      // Adiciona estilo extra via JS caso necessário
      navbar.style.padding = '5px 0';
    } else {
      navbar.classList.remove('scrolled');
      navbar.style.padding = '0';
    }
  };

  window.addEventListener('scroll', handleNavbarScroll);
  handleNavbarScroll(); // Executa no carregamento caso o usuário recarregue a página já com scroll


  // 3. ANIMAÇÕES DE REVELAÇÃO NO SCROLL (INTERSECTION OBSERVER)
  const revealElements = document.querySelectorAll('.scroll-reveal');

  if ('IntersectionObserver' in window && revealElements.length > 0) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          // Para de observar depois que anima uma vez (opcional)
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null, // viewport do navegador
      rootMargin: '0px',
      threshold: 0.15 // Dispara quando 15% do elemento estiver visível
    });

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });
  } else {
    // Fallback caso o navegador não tenha suporte a IntersectionObserver
    revealElements.forEach(element => {
      element.classList.add('active');
    });
  }


  // 4. PREPARAÇÃO PARA FUTURA INTEGRAÇÃO DE PAGAMENTO
  // Esta função pode ser disparada quando o gateway real estiver pronto para inicializar
  window.initPaymentGateway = (gatewayConfig) => {
    console.log('Payment Gateway ready to be initialized with config:', gatewayConfig);
    const container = document.getElementById('payment-gateway-container');
    if (container) {
      // Exemplo de manipulação futura:
      // container.innerHTML = '<p>Carregando formulário seguro do gateway...</p>';
    }
  };

  // 5. CAPTAÇÃO DE LEADS (DEMONSTRAÇÃO LOCAL)
  const leadForm = document.getElementById('lead-form');
  const leadFeedback = document.getElementById('lead-feedback');

  if (leadForm) {
    leadForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const formData = new FormData(leadForm);
      const lead = {
        name: formData.get('name'),
        phone: formData.get('phone'),
        email: formData.get('email'),
        cpf: formData.get('cpf'),
        interest: formData.get('interest'),
        source: formData.get('source'),
        stage: 'lead',
        consent: formData.get('consent') === 'on',
        createdAt: new Date().toISOString()
      };

      const savedLeads = JSON.parse(localStorage.getItem('milSorrisosLeads') || '[]');
      savedLeads.push(lead);
      localStorage.setItem('milSorrisosLeads', JSON.stringify(savedLeads));

      // Salva flag de registro para liberar acesso direto à comunidade
      localStorage.setItem('milSorrisosRegistered', 'true');

      const proceedToWhatsApp = () => {
        if (leadFeedback) {
          leadFeedback.textContent = 'Redirecionando para o WhatsApp...';
        }
        // Redireciona para o WhatsApp após a inscrição
        setTimeout(() => {
          const text = encodeURIComponent(`Olá! Acabei de me cadastrar no site para saber mais sobre o Réveillon Mil Sorrisos 2027. Meu nome é ${lead.name}.`);
          window.location.href = `https://wa.me/5521936183887?text=${text}`;
        }, 500);
        leadForm.reset();
      };

      // URL do Web App do Google Apps Script (Insira a URL aqui após a configuração)
      const GOOGLE_SHEETS_URL = 'https://script.google.com/macros/s/AKfycbzjU8a1ynSofhZRqq4dGpcdaDSjyZVe0HRuS_e8yG_XkwWUr20n2xDRuBi038sJdYNJRw/exec';

      if (GOOGLE_SHEETS_URL) {
        if (leadFeedback) {
          leadFeedback.textContent = 'Salvando interesse...';
        }
        fetch(GOOGLE_SHEETS_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(lead)
        })
        .then(() => {
          proceedToWhatsApp();
        })
        .catch(err => {
          console.error('Erro ao salvar no Sheets:', err);
          proceedToWhatsApp();
        });
      } else {
        proceedToWhatsApp();
      }
    });
  }

  // 7. LÓGICA DE BLOQUEIO / LIBERAÇÃO DA COMUNIDADE & PREVENÇÃO DE LEADS DUPLICADOS
  const communityLinks = document.querySelectorAll('.community-link');
  const hasRegistered = localStorage.getItem('milSorrisosRegistered') === 'true';
  const whatsappGroupLink = 'https://chat.whatsapp.com/CzPm2pqlP1X4F3IS29yD3H';

  if (hasRegistered) {
    // Atualiza todos os botões da comunidade para irem direto pro WhatsApp Grupo
    communityLinks.forEach(link => {
      link.href = whatsappGroupLink;
      link.target = '_blank';
      link.rel = 'noopener';
    });

    // Modifica a seção de cadastro para evitar novos cadastros do mesmo usuário (Tráfego Pago)
    if (leadForm) {
      const formContainer = leadForm.parentElement;
      formContainer.style.display = 'block';
      formContainer.style.maxWidth = '800px';
      formContainer.style.margin = '0 auto';
      formContainer.innerHTML = `
        <div class="lead-copy" style="width: 100%; text-align: center;">
          <span class="section-label">Cadastro Concluído</span>
          <h2 class="section-title">Você já está na nossa Lista VIP!</h2>
          <p class="section-lead">Sua vaga está garantida. Acesse nossa comunidade exclusiva no WhatsApp para não perder nenhuma novidade ou fale diretamente com a nossa equipe.</p>
          <div style="margin-top: 32px; display: flex; gap: 16px; justify-content: center; flex-wrap: wrap;">
            <a href="${whatsappGroupLink}" target="_blank" rel="noopener" class="btn btn-primary">
              <i class="fa-brands fa-whatsapp"></i> Grupo Oficial
            </a>
            <a href="https://wa.me/5521936183887?text=Ol%C3%A1!%20Gostaria%20de%20falar%20com%20o%20atendimento." target="_blank" rel="noopener" class="btn btn-secondary" style="border-color: var(--color-dark); color: var(--color-dark);">
              Falar com Atendimento
            </a>
          </div>
        </div>
      `;
    }
  } else {
    // Destaca o formulário ao clicar em um link bloqueado
    communityLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        setTimeout(() => {
          if (leadForm) {
            leadForm.style.boxShadow = '0 0 0 4px var(--color-primary)';
            leadForm.style.transition = 'box-shadow 0.5s ease';
            setTimeout(() => { leadForm.style.boxShadow = 'none'; }, 1500);
          }
        }, 500);
      });
    });
  }

  // 6. LGPD BANNER
  const lgpdBanner = document.getElementById('lgpd-banner');
  const lgpdAcceptBtn = document.getElementById('lgpd-accept');
  const lgpdConsentKey = 'lgpd_consent_timestamp';
  
  if (lgpdBanner && lgpdAcceptBtn) {
    const consentTimestamp = localStorage.getItem(lgpdConsentKey);
    const oneYearInMs = 365 * 24 * 60 * 60 * 1000;
    const now = Date.now();

    // Se não tem consentimento ou se passou de 1 ano
    if (!consentTimestamp || (now - parseInt(consentTimestamp, 10)) > oneYearInMs) {
      lgpdBanner.style.display = 'block';
    }

    lgpdAcceptBtn.addEventListener('click', () => {
      localStorage.setItem(lgpdConsentKey, now.toString());
      lgpdBanner.style.display = 'none';
    });
  }

  // 8. GALERIA DE MEMÓRIAS (LIGHTBOX + LOAD MORE)
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  const lightboxCounter = document.getElementById('lightbox-counter');
  let currentIndex = 0;
  let visibleItems = [];

  // Paginação: mostra as 9 primeiras e esconde o resto
  const INITIAL_COUNT = 9;
  const loadMoreBtn = document.getElementById('btn-load-more');
  const loadMoreWrapper = document.getElementById('gallery-load-more');

  if (galleryItems.length > INITIAL_COUNT) {
    galleryItems.forEach((item, i) => {
      if (i >= INITIAL_COUNT) item.style.display = 'none';
    });
    if (loadMoreWrapper) loadMoreWrapper.style.display = 'block';
  }

  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', () => {
      galleryItems.forEach(item => {
        item.style.display = '';
        item.style.opacity = '0';
        item.style.transform = 'translateY(20px)';
        requestAnimationFrame(() => {
          item.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
          item.style.opacity = '1';
          item.style.transform = 'translateY(0)';
        });
      });
      loadMoreWrapper.style.display = 'none';
    });
  }

  // Lightbox
  function openLightbox(index) {
    visibleItems = [...galleryItems].filter(i => i.style.display !== 'none');
    currentIndex = index;
    const src = visibleItems[currentIndex]?.getAttribute('data-full');
    if (!src || !lightbox) return;
    lightboxImg.classList.remove('loaded');
    lightboxImg.src = src;
    lightboxImg.onload = () => lightboxImg.classList.add('loaded');
    lightboxCounter.textContent = `${currentIndex + 1} / ${visibleItems.length}`;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (lightbox) {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  function navigateLightbox(dir) {
    currentIndex = (currentIndex + dir + visibleItems.length) % visibleItems.length;
    const src = visibleItems[currentIndex]?.getAttribute('data-full');
    if (!src) return;
    lightboxImg.classList.remove('loaded');
    lightboxImg.src = src;
    lightboxImg.onload = () => lightboxImg.classList.add('loaded');
    lightboxCounter.textContent = `${currentIndex + 1} / ${visibleItems.length}`;
  }

  galleryItems.forEach((item) => {
    item.addEventListener('click', () => {
      const visibles = [...galleryItems].filter(gi => gi.style.display !== 'none');
      openLightbox(visibles.indexOf(item));
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener('click', () => navigateLightbox(-1));
  if (lightboxNext) lightboxNext.addEventListener('click', () => navigateLightbox(1));
  if (lightbox) lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

  document.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') navigateLightbox(-1);
    if (e.key === 'ArrowRight') navigateLightbox(1);
  });

});
