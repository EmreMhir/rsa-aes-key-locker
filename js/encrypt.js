/* =============================================================
   encrypt.js
   AES anahtarını birden fazla alıcının RSA public key'i ile şifrele
   Özellikler: fingerprint, drag&drop, validasyon
   Gizlilik: alıcı ismi pakette saklanmaz
   ============================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const encryptForm = document.getElementById('encryptForm');
  const aesKeyInput = document.getElementById('aesKeyInput');
  const recipientsContainer = document.getElementById('recipientsContainer');
  const recipientTemplate = document.getElementById('recipientTemplate');
  const addRecipientBtn = document.getElementById('addRecipientBtn');
  const packageOutput = document.getElementById('packageOutput');
  const resultPanel = document.getElementById('resultPanel');
  const individualResults = document.getElementById('individualResults');
  const downloadPackageBtn = document.getElementById('downloadPackageBtn');
  const clearEncryptBtn = document.getElementById('clearEncryptBtn');
  const submitButton = encryptForm.querySelector('button[type="submit"]');

  let recipientCounter = 0;

  // Avatar renk paleti
  const avatarPalette = [
    'linear-gradient(135deg, #5eead4, #818cf8)',
    'linear-gradient(135deg, #fb7185, #fbbf24)',
    'linear-gradient(135deg, #a78bfa, #ec4899)',
    'linear-gradient(135deg, #38bdf8, #34d399)',
    'linear-gradient(135deg, #facc15, #fb923c)',
    'linear-gradient(135deg, #f472b6, #c084fc)',
  ];

  function getInitials(name) {
    if (!name) return '?';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function colorForName(name) {
    if (!name) return avatarPalette[0];
    let sum = 0;
    for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
    return avatarPalette[sum % avatarPalette.length];
  }

  function addRecipient(name = '') {
    recipientCounter++;
    const clone = recipientTemplate.content.cloneNode(true);
    const card = clone.querySelector('.recipient-card');
    const nameInput = clone.querySelector('.recipient-name');
    const removeBtn = clone.querySelector('.remove-recipient');
    const publicKeyInput = clone.querySelector('.public-key-input');
    const fingerprint = clone.querySelector('.fingerprint');
    const avatar = clone.querySelector('.recipient-avatar');
    const dropZone = clone.querySelector('.recipient-drop');

    const localId = `recipient-pk-${recipientCounter}`;
    publicKeyInput.id = localId;
    const dropId = `recipient-drop-${recipientCounter}`;
    dropZone.id = dropId;

    nameInput.value = name;
    avatar.textContent = getInitials(name);
    avatar.style.background = colorForName(name);

    nameInput.addEventListener('input', () => {
      avatar.textContent = getInitials(nameInput.value);
      avatar.style.background = colorForName(nameInput.value);
    });

    // Public key girildiğinde fingerprint hesapla
    const updateFingerprint = async () => {
      const pem = publicKeyInput.value.trim();
      if (!pem) {
        fingerprint.classList.add('hidden');
        return;
      }
      const fp = await generatePemFingerprint(pem, 'PUBLIC KEY');
      if (fp) {
        fingerprint.textContent = fp;
        fingerprint.classList.remove('hidden');
      } else {
        fingerprint.textContent = 'Geçersiz PEM formatı';
        fingerprint.classList.remove('hidden');
      }
    };

    publicKeyInput.addEventListener('input', updateFingerprint);
    publicKeyInput.addEventListener('change', updateFingerprint);

    removeBtn.addEventListener('click', () => {
      if (recipientsContainer.children.length <= 1) {
        window.toast.error('En az bir alıcı olmalıdır.');
        return;
      }
      card.remove();
    });

    recipientsContainer.appendChild(clone);
    attachFileDropToTextarea(localId, dropId, ['.pem', '.txt', '.key']);
  }

  function getRecipients() {
    return [...recipientsContainer.querySelectorAll('.recipient-card')].map((card) => ({
      name: card.querySelector('.recipient-name').value.trim(),
      publicKey: card.querySelector('.public-key-input').value.trim(),
    }));
  }

  async function renderIndividualResults(encryptedKeys) {
    individualResults.innerHTML = '';
    for (let i = 0; i < encryptedKeys.length; i++) {
      const item = encryptedKeys[i];
      const div = document.createElement('div');
      div.className = 'result-item success-item';
      const label = encryptedKeys.length > 1 ? `Kayıt #${i + 1} Şifrelendi` : 'Şifreleme Başarılı';
      div.innerHTML = `
        <div class="result-head">
          <svg style="color: var(--success); width:18px; height:18px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          <strong>${label}</strong>
        </div>
        ${item.fingerprint ? `<div class="fingerprint" style="margin-top:0; margin-bottom:10px;">${item.fingerprint}</div>` : ''}
        <code>${escapeHtml(item.encryptedAESKey)}</code>
        <div class="button-group" style="margin-top:10px;">
          <button class="btn small ghost copy-encrypted" data-value="${escapeHtml(item.encryptedAESKey)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            Şifreli Çıktıyı Kopyala
          </button>
        </div>`;
      individualResults.appendChild(div);
    }

    individualResults.querySelectorAll('.copy-encrypted').forEach(b => {
      b.addEventListener('click', async () => {
        try {
          await copyText(b.dataset.value);
          window.toast.success('Şifreli AES kopyalandı.');
        } catch (e) { window.toast.error('Kopyalanamadı.'); }
      });
    });
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  addRecipientBtn.addEventListener('click', () => {
    addRecipient();
  });

  encryptForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      clearStatus();
      resultPanel.classList.add('hidden');
      individualResults.innerHTML = '';

      const aesKey = aesKeyInput.value.trim();
      if (!aesKey) throw new Error('AES anahtarı boş olamaz.');

      const aesKeyByteLength = new TextEncoder().encode(aesKey).byteLength;
      if (aesKeyByteLength > 180) {
        throw new Error('AES anahtarı çok uzun (max ~180 byte). Bu sistem AES anahtarı gibi küçük veriler için tasarlandı.');
      }

      const recipients = getRecipients();
      if (!recipients.length) throw new Error('En az bir alıcı ekleyin.');

      recipients.forEach((recipient, index) => {
        if (!recipient.name) throw new Error(`Alıcı ${index + 1} ismi boş olamaz.`);
        if (!recipient.publicKey) throw new Error(`${recipient.name} için public key girilmedi.`);
      });

      // Tekrarlayan public key kontrolü
      const fingerprints = await Promise.all(
        recipients.map(r => generatePemFingerprint(r.publicKey, 'PUBLIC KEY'))
      );
      const seen = new Set();
      for (let i = 0; i < fingerprints.length; i++) {
        if (!fingerprints[i]) {
          throw new Error(`${recipients[i].name} için geçersiz public key formatı.`);
        }
        if (seen.has(fingerprints[i])) {
          window.toast.warning('Birden fazla alıcı aynı public key\'i kullanıyor.');
          break;
        }
        seen.add(fingerprints[i]);
      }

      submitButton.disabled = true;
      submitButton.innerHTML = '<span class="spinner"></span><span>Şifreleniyor...</span>';

      const encryptedKeys = [];
      for (const recipient of recipients) {
        const encryptedAESKey = await encryptAESKeyWithRSA(aesKey, recipient.publicKey);
        encryptedKeys.push({
          // Alıcı ismi paketten çıkarıldı — gizlilik (metadata sızıntısı önleme)
          fingerprint: await generatePemFingerprint(recipient.publicKey, 'PUBLIC KEY'),
          encryptedAESKey,
        });
      }

      const packageData = {
        type: 'rsa-aes-key-locker-package',
        version: '1.1',
        algorithm: 'RSA-OAEP',
        hash: 'SHA-256',
        createdAt: new Date().toISOString(),
        encryptedKeys,
      };

      packageOutput.value = JSON.stringify(packageData, null, 2);
      await renderIndividualResults(encryptedKeys);
      resultPanel.classList.remove('hidden');
      resultPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      window.toast.success(`${encryptedKeys.length} alıcı için AES anahtarı şifrelendi.`);
    } catch (error) {
      window.toast.error(error.message || 'Şifreleme başarısız oldu.');
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        <span>AES Anahtarını Şifrele</span>`;
    }
  });

  downloadPackageBtn.addEventListener('click', () => {
    if (!packageOutput.value.trim()) {
      window.toast.error('Önce şifreleme paketi oluşturun.');
      return;
    }
    downloadTextFile(`aes-key-package-${Date.now()}.json`, packageOutput.value);
    window.toast.success('Paket indirildi.');
  });

  clearEncryptBtn.addEventListener('click', () => {
    aesKeyInput.value = '';
    recipientsContainer.innerHTML = '';
    packageOutput.value = '';
    individualResults.innerHTML = '';
    resultPanel.classList.add('hidden');
    clearStatus();
    recipientCounter = 0;
    addRecipient('');
    window.toast.info('Form temizlendi.');
  });

  // İlk alıcıyı ekle
  addRecipient('');
});