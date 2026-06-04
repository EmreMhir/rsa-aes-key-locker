/* =============================================================
   generate-keys.js
   RSA anahtar çifti üretimi + fingerprint görüntüleme
   ============================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const generateBtn = document.getElementById('generateBtn');
  const keySize = document.getElementById('keySize');
  const publicKeyOutput = document.getElementById('publicKeyOutput');
  const privateKeyOutput = document.getElementById('privateKeyOutput');
  const downloadPublicBtn = document.getElementById('downloadPublicBtn');
  const downloadPrivateBtn = document.getElementById('downloadPrivateBtn');
  const downloadBothBtn = document.getElementById('downloadBothBtn');
  const publicFingerprint = document.getElementById('publicFingerprint');
  const privateFingerprint = document.getElementById('privateFingerprint');
  const keyInfo = document.getElementById('keyInfo');

  generateBtn.addEventListener('click', async () => {
    try {
      clearStatus();
      generateBtn.disabled = true;
      generateBtn.innerHTML = '<span class="spinner"></span><span>Anahtar üretiliyor...</span>';

      const selectedSize = Number(keySize.value);
      const start = performance.now();

      const keyPair = await generateRSAKeyPair(selectedSize);
      const publicPem = await exportPublicKeyToPem(keyPair.publicKey);
      const privatePem = await exportPrivateKeyToPem(keyPair.privateKey);

      const elapsed = ((performance.now() - start) / 1000).toFixed(2);

      publicKeyOutput.value = publicPem;
      privateKeyOutput.value = privatePem;

      // Fingerprint hesaplama
      const pubFp = await generatePemFingerprint(publicPem, 'PUBLIC KEY');
      const prvFp = await generatePemFingerprint(privatePem, 'PRIVATE KEY');
      if (publicFingerprint && pubFp) {
        publicFingerprint.textContent = pubFp;
        publicFingerprint.classList.remove('hidden');
      }
      if (privateFingerprint && prvFp) {
        privateFingerprint.textContent = prvFp;
        privateFingerprint.classList.remove('hidden');
      }

      // Bilgi paneli
      if (keyInfo) {
        keyInfo.innerHTML = `
          <div class="info-box">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
            <span>
              <strong>${selectedSize} bit</strong> RSA anahtar çifti <strong>${elapsed} saniyede</strong> oluşturuldu.
              Algoritma: <code>RSA-OAEP</code> + <code>SHA-256</code>.
            </span>
          </div>`;
        keyInfo.classList.remove('hidden');
      }

      if (window.toast) {
        window.toast.success(`${selectedSize} bit anahtar çifti oluşturuldu.`);
      } else {
        setStatus(`${selectedSize} bit RSA anahtar çifti oluşturuldu.`, 'success');
      }
    } catch (error) {
      if (window.toast) window.toast.error(error.message || 'Anahtar oluşturulamadı.');
      else setStatus(error.message || 'Anahtar oluşturulamadı.', 'error');
    } finally {
      generateBtn.disabled = false;
      generateBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>
        <span>RSA Anahtar Çifti Üret</span>`;
    }
  });

  downloadPublicBtn.addEventListener('click', () => {
    if (!publicKeyOutput.value.trim()) {
      window.toast.error('Önce public key oluşturun.');
      return;
    }
    downloadTextFile('rsa-public-key.pem', publicKeyOutput.value);
    window.toast.success('Public key indirildi.');
  });

  downloadPrivateBtn.addEventListener('click', () => {
    if (!privateKeyOutput.value.trim()) {
      window.toast.error('Önce private key oluşturun.');
      return;
    }
    downloadTextFile('rsa-private-key.pem', privateKeyOutput.value);
    window.toast.success('Private key indirildi.');
  });

  if (downloadBothBtn) {
    downloadBothBtn.addEventListener('click', () => {
      if (!publicKeyOutput.value.trim() || !privateKeyOutput.value.trim()) {
        window.toast.error('Önce anahtar çiftini oluşturun.');
        return;
      }
      downloadTextFile('rsa-public-key.pem', publicKeyOutput.value);
      setTimeout(() => downloadTextFile('rsa-private-key.pem', privateKeyOutput.value), 200);
      window.toast.success('Her iki anahtar indirildi.');
    });
  }
});
