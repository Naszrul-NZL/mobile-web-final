// Takes a photo. Opens a file picker in Chrome and the real camera in the APK (Capacitor plugin).
// Other pages use it like this:  const blob = await DeviceCamera.capture();
window.DeviceCamera = {
  // Resolves to an image Blob, or null if the user cancelled. Throws a readable Error otherwise.
  async capture() {
    return IS_NATIVE ? this.fromPlugin() : this.fromFilePicker();
  },

  async fromPlugin() {
    try {
      const photo = await Capacitor.Plugins.Camera.takePhoto({
        quality: 70,
        targetWidth: 1280,
        targetHeight: 1280,
      });
      // The plugin gives an address inside the phone. Read it to get the image itself.
      const response = await fetch(photo.webPath || Capacitor.convertFileSrc(photo.uri));
      return await response.blob();
    } catch (error) {
      switch (error.code) {
        case 'OS-PLUG-CAMR-0006':
          return null;   // the user cancelled
        case 'OS-PLUG-CAMR-0003':
          throw new Error('Camera access is off. Allow it in your phone settings, then try again.');
        case 'OS-PLUG-CAMR-0007':
          throw new Error('No camera is available on this device.');
        default:
          throw new Error('Could not take the photo. Please try again.');
      }
    }
  },

  fromFilePicker() {
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.capture = 'environment';
      input.addEventListener('change', () => resolve(input.files[0] || null));
      input.addEventListener('cancel', () => resolve(null));
      input.click();
    });
  },
};
