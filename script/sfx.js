(function () {
    var base = {};
    function get(name) {
        if (!base[name]) {
            var a = new Audio("/audio/" + name + ".mp3");
            a.preload = "auto";
            base[name] = a;
        }
        return base[name];
    }
    window.UstaziumSFX = {
        play: function (name, opt) {
            try {
                var a = get(name).cloneNode(true);
                opt = opt || {};
                a.volume = opt.volume == null ? 1 : opt.volume;
                if (opt.rate) {
                    a.preservesPitch = false;
                    a.mozPreservesPitch = false;
                    a.webkitPreservesPitch = false;
                    a.playbackRate = opt.rate;
                }
                var p = a.play();
                if (p && p.catch) p.catch(function () {});
                return a;
            } catch (e) { return null; }
        },
        preload: function (names) { names.forEach(get); }
    };
})();
