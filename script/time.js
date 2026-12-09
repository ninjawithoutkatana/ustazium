function showTime() {
    const clock = document.getElementById("MyClockDisplay");
    if (!clock) return;

    const date = new Date();
    let h = date.getHours();
    let m = date.getMinutes();
    const session = h >= 12 ? " PM" : " AM";

    h = h % 12;
    if (h === 0) h = 12;

    h = h < 10 ? "0" + h : h;
    m = m < 10 ? "0" + m : m;

    clock.textContent = h + ":" + m + session;
    setTimeout(showTime, 1000);
}

showTime();

(function ($) {
    if (!$) return;

    $(document).ready(function () {
        const $box = $(".weather-box");
        const $temperature = $(".js-temp");
        const $temperatureUnit = $(".js-temp-unit");

        const OPEN_WEATHER_APPID = "57d6d3575458519af4e1386b34a7ac48";

        $.getJSON("https://ipinfo.io/json").done(function (geo) {
            if (!geo || !geo.city) return;

            const url = "https://api.openweathermap.org/data/2.5/weather?q=" +
                encodeURIComponent(geo.city + "," + geo.country) +
                "&appid=" + OPEN_WEATHER_APPID;

            $.getJSON(url).done(function (weather) {
                if (!weather || !weather.main) return;

                const kelvin = weather.main.temp;
                const celsius = Math.round(kelvin - 273.15);
                const fahrenheit = Math.round((kelvin - 273.15) * 9 / 5 + 32);

                $temperature.text(celsius);
                $box.css("display", "");

                $temperatureUnit.on("click", function (e) {
                    e.preventDefault();
                    const $this = $(this);
                    if ($this.text() === "F") {
                        $this.text("C");
                        $temperature.text(celsius);
                    } else {
                        $this.text("F");
                        $temperature.text(fahrenheit);
                    }
                });
            });
        });
    });
})(window.jQuery);
