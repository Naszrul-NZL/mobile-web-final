// Gets the phone's location. Works in Chrome (browser API) and in the APK (Capacitor plugin).
// Other pages use it like this:  const here = await DeviceLocation.getCurrent();
window.DeviceLocation = {
  // Resolves to { latitude, longitude, accuracy }. Throws a readable Error.
  async getCurrent() {
    const options = { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 };
    try {
      const position = IS_NATIVE
        ? await Capacitor.Plugins.Geolocation.getCurrentPosition(options)
        : await new Promise((resolve, reject) =>
            navigator.geolocation.getCurrentPosition(resolve, reject, options));
      const { latitude, longitude, accuracy } = position.coords;
      return { latitude, longitude, accuracy };
    } catch (error) {
      // Browser: code 1 = denied. The OS-PLUG codes come from the Capacitor plugin.
      const denied = error.code === 1 || error.code === 'OS-PLUG-GLOC-0003';
      const off = ['OS-PLUG-GLOC-0007', 'OS-PLUG-GLOC-0009', 'OS-PLUG-GLOC-0017'].includes(error.code);
      if (denied) throw new Error('Location permission was denied. Allow it in settings, then try again.');
      if (off) throw new Error('Location is turned off. Turn it on, then try again.');
      throw new Error('Could not find your location. Move to an open area and try again.');
    }
  },
};
