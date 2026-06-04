/* =============================================================
   decrypt.js
   Şifreli AES anahtarını private key ile çözer.
   Özellikler: paket otomatik algılama, drag&drop, fingerprint
   Gizlilik: alıcı ismi sonuç ekranında gösterilmez
   ============================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const decryptForm = document.getElementById('decryptForm');
  const encryptedInput = document.getElementById('encryptedInput');
  const privateKeyInput = document.getElementById('privateKeyInput');
  const decryptedOutput = document.getElementById('decryptedOutput');
  const decryptResultPanel = document.getElementById('decryptResultPanel');
  const decryptDetails = document.getElementById('decryptDetails');
  const clearDecryptBtn = document.getElementById('clearDecryptBtn');
  const privateKeyFp = document.getElementById('privateKeyFp');
  const submitButton = decryptForm.querySelector('button[type="submit"]');

  attachFileDropToTextarea('encryptedInput', 'package-drop', ['.json', '.txt']);
  attachFileDropToTextarea('privateKeyInput', 'private-drop', ['.pem', '.txt', '.key']);

  const updatePrivateFp = async () => {
    const pem = privateKeyInput.value.trim();
    if (!pem) {
      privateKeyFp.classList.add('hidden');
      return;
    }
    const fp = await generatePemFingerprint(pem, 'PRIVATE KEY');
    if (fp) {
      privateKeyFp.textContent = fp;
      privateKeyFp.classList.remove('hidden');
    } else {
      privateKeyFp.textContent = 'Geçersiz PRIVATE KEY formatı';
      privateKeyFp.classList.remove('hidden');
    }
  };
  privateKeyInput.addEventListener('input', updatePrivateFp);
  privateKeyInput.addEventListener('change', updatePrivateFp);

  function extractEncryptedItems(input) {
    const trimmed = input.trim();
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed.encryptedKeys)) {
        return parsed.encryptedKeys.map((item) => ({
          encryptedAESKey: item.encryptedAESKey,
          fingerprint: item.fingerprint || null,
        }));
      }
      if (parsed.encryptedAESKey) {
        return [{
          encryptedAESKey: parsed.encryptedAESKey,
          fingerprint: parsed.fingerprint || null,
        }];
      }
      throw new Error('JSON içinde encryptedKeys veya encryptedAESKey alanı bulunamadı.');
    } catch (error) {
      if (trimmed.startsWith('{') || trimmed.startsWith('[')) throw error;
      return [{ encryptedAESKey: trimmed, fingerprint: null }];
    }
  }

  function renderDetails(successes, failures) {
    decryptDetails.innerHTML = '';

    successes.forEach((item, index) => {
      const div = document.createElement('div');
      div.className = 'result-item success-item';
      const label = successes.length > 1 ? `Kayıt #${index + 1} Çözüldü` : 'AES Anahtarı Başarıyla Çözüldü';
      div.innerHTML = `
        <div class="result-head">
          <svg style="color: var(--success); width: 18px; height: 18px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          <strong>${label}</strong>
        </div>
        <code>${escapeHtml(item.decryptedText)}</code>
        <div class="button-group" style="margin-top:10px;">
          <button class="btn small ghost copy-decrypted" data-value="${escapeHtml(item.decryptedText)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            Bu Anahtarı Kopyala
          </button>
        </div>`;
      decryptDetails.appendChild(div);
    });

    if (failures.length) {
      const div = document.createElement('div');
      div.className = 'result-item';
      div.innerHTML = `
        <div class="result-head">
          <svg style="color: var(--muted); width: 18px; height: 18px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <strong>Çözülemeyen kayıt: ${failures.length}</strong>
        </div>
        <code>Bu normaldir. Private key sadece kendi public key'i ile şifrelenmiş kayıtları çözebilir.</code>`;
      decryptDetails.appendChild(div);
    }

    decryptDetails.querySelectorAll('.copy-decrypted').forEach(b => {
      b.addEventListener('click', async () => {
        try {
          await copyText(b.dataset.value);
          window.toast.success('AES anahtarı kopyalandı.');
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

  decryptForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      clearStatus();
      decryptResultPanel.classList.add('hidden');
      decryptedOutput.value = '';
      decryptDetails.innerHTML = '';

      const input = encryptedInput.value.trim();
      const privateKeyPem = privateKeyInput.value.trim();
      if (!input) throw new Error('Şifreli AES anahtarı veya paket boş olamaz.');
      if (!privateKeyPem) throw new Error('Private key boş olamaz.');

      const items = extractEncryptedItems(input);
      if (!items.length) throw new Error('Çözülecek kayıt bulunamadı.');

      submitButton.disabled = true;
      submitButton.innerHTML = '<span class="spinner"></span><span>Çözülüyor...</span>';

      const successes = [];
      const failures = [];
      for (const item of items) {
        try {
          if (!item.encryptedAESKey) throw new Error('encryptedAESKey boş.');
          const decryptedText = await decryptAESKeyWithRSA(item.encryptedAESKey, privateKeyPem);
          successes.push({ decryptedText });
        } catch (error) {
          failures.push({ error });
        }
      }

      if (!successes.length) {
        throw new Error('Hiçbir kayıt çözülemedi. Private key yanlış olabilir veya şifreli veri bozulmuş olabilir.');
      }

      decryptedOutput.value = successes.map(s => s.decryptedText).join('\n');
      renderDetails(successes, failures);
      decryptResultPanel.classList.remove('hidden');
      decryptResultPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      window.toast.success(`${successes.length} kayıt başarıyla çözüldü.`);
    } catch (error) {
      window.toast.error(error.message || 'Çözme işlemi başarısız oldu.');
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>
        <span>AES Anahtarını Çöz</span>`;
    }
  });

  clearDecryptBtn.addEventListener('click', () => {
    encryptedInput.value = '';
    privateKeyInput.value = '';
    decryptedOutput.value = '';
    decryptDetails.innerHTML = '';
    decryptResultPanel.classList.add('hidden');
    privateKeyFp.classList.add('hidden');
    clearStatus();
    window.toast.info('Form temizlendi.');
  });
});