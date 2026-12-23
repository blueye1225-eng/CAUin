(function (window, $) {
  "use strict";

  function pad(num) {
    return num < 10 ? "0" + num : String(num);
  }

  function initHeroVideo() {
    var video = document.querySelector(".home-hero__visual video");
    var visual = document.querySelector(".home-hero__visual");
    var controls = document.querySelector(".home-hero__controls");
    var toggle = document.querySelector(".js-hero-toggle");
    var close = document.querySelector(".js-hero-close");
    var title = document.getElementById("hero-title");

    if (!video || !visual || !controls || !toggle || !close || !title) return;

    function updateToggleLabel() {
      var isPlaying = !video.paused;
      toggle.setAttribute("aria-label", isPlaying ? "영상 일시 정지" : "영상 재생");
      toggle.classList.toggle("is-playing", isPlaying);
    }

    video.addEventListener("play", updateToggleLabel);
    video.addEventListener("pause", updateToggleLabel);

    toggle.addEventListener("click", function () {
      if (video.paused) {
        var playResult = video.play();
        if (playResult && typeof playResult.catch === "function") {
          playResult.catch(function (error) {
            console.error("홍보 영상 재생에 실패했습니다.", error);
            updateToggleLabel();
          });
        }
      } else {
        video.pause();
      }
    });

    close.addEventListener("click", function () {
      video.pause();
      visual.classList.add("is-hidden");
      controls.classList.add("is-hidden");
      title.focus();
    });

    updateToggleLabel();
  }

  function initSectionSlider(options) {
    var $section = $(options.section);
    if (!$section.length) return null;

    var $slider = $section.find(options.slider);
    var $syncSlider = options.syncSlider ? $section.find(options.syncSlider) : $();
    if (!$slider.length || $slider.hasClass("slick-initialized")) return null;

    var $carousel = options.carousel
      ? $section.find(options.carousel)
      : $section.find(".carousel").first();
    var $status = $carousel.find(".carousel__status");
    var $indicators = $carousel.find(".carousel__indicators");
    var $progressBar = $carousel.find(".carousel__progress span");
    var $prevBtn = $carousel.find(options.prevBtn || ".carousel__btn--prev");
    var $nextBtn = $carousel.find(options.nextBtn || ".carousel__btn--next");
    var $toggleBtn = $carousel.find(options.toggleBtn || ".carousel__btn--toggle");

    var autoplayEnabled = options.autoplay !== false;
    var autoplaySpeed = options.autoplaySpeed || 4000;
    var startDelay = options.startDelay || 0;
    var isPlaying = autoplayEnabled;
    var totalSlides = 0;
    var delayTimer = null;

    function renderIndicators(count) {
      if (!$indicators.length) return;
      var html = "";
      for (var i = 0; i < count; i++) {
        html +=
          "<li" + (i === 0 ? ' class="is-active"' : "") + ">" +
          '<button type="button" aria-label="' + (i + 1) + '번 슬라이드로 이동"' +
          (i === 0 ? ' aria-current="true"' : "") +
          "></button></li>";
      }
      $indicators.html(html);
    }

    function updateUI(currentIndex) {
      if (!totalSlides) return;

      if ($status.length) {
        $status.html("<span>" + pad(currentIndex + 1) + "</span> / " + pad(totalSlides));
      }

      if ($indicators.length) {
        var $indicatorItems = $indicators.find("li");
        $indicatorItems.removeClass("is-active");
        $indicatorItems.find("button").removeAttr("aria-current");
        $indicatorItems.eq(currentIndex).addClass("is-active")
          .find("button").attr("aria-current", "true");
      }

      if ($progressBar.length) {
        var percent = ((currentIndex + 1) / totalSlides) * 100;
        $progressBar.css("width", percent + "%");
      }
    }

    function syncToggle() {
      if (!$toggleBtn.length) return;
      $toggleBtn
        .toggleClass("is-playing", isPlaying)
        .attr("aria-pressed", String(isPlaying))
        .attr("aria-label", isPlaying ? "자동 재생 일시정지" : "자동 재생 시작");
    }

    function playSlider() {
      if (!autoplayEnabled || !$slider.hasClass("slick-initialized")) return;
      $slider.slick("slickPlay");
      isPlaying = true;
      syncToggle();
    }

    function pauseSlider() {
      if (!$slider.hasClass("slick-initialized")) return;
      $slider.slick("slickPause");
      isPlaying = false;
      syncToggle();
    }

    // 기존 리스너 중복 방지 후 바인딩
    $slider.off(".sectionSlider");

    $slider.on("init.sectionSlider reInit.sectionSlider", function (event, slick) {
      totalSlides = slick.slideCount;
      renderIndicators(totalSlides);
      updateUI(slick.currentSlide || 0);
    });

    $slider.on("afterChange.sectionSlider", function (event, slick, currentSlide) {
      totalSlides = slick.slideCount;
      updateUI(currentSlide);
    });

    // 보조 슬라이더(asNavFor)가 있는 경우 먼저 초기화 (예: Research 좌측 스토리)
    if ($syncSlider.length && !$syncSlider.hasClass("slick-initialized")) {
      var syncSettings = $.extend(
        {
          slidesToShow: 1,
          slidesToScroll: 1,
          arrows: false,
          dots: false,
          fade: true,
          asNavFor: $slider
        },
        options.syncSlickOptions || {}
      );
      $syncSlider.slick(syncSettings);
    }

    // 메인 슬라이더 초기화 (초기 딜레이 적용 시 autoplay false로 시작 후 타이머로 시작)
    var mainSettings = $.extend(
      {
        slidesToShow: 1,
        slidesToScroll: 1,
        arrows: false,
        dots: false,
        infinite: true,
        autoplay: autoplayEnabled && startDelay === 0,
        autoplaySpeed: autoplaySpeed,
        pauseOnHover: false,
        pauseOnFocus: false,
        adaptiveHeight: false
      },
      $syncSlider.length ? { asNavFor: $syncSlider } : {},
      options.slickOptions || {}
    );

    $slider.slick(mainSettings);

    if (autoplayEnabled && startDelay > 0) {
      isPlaying = false;
      syncToggle();
      clearTimeout(delayTimer);
      delayTimer = setTimeout(function () {
        playSlider();
      }, startDelay);
    } else {
      isPlaying = autoplayEnabled;
      syncToggle();
    }

    $prevBtn.off("click.sectionSlider").on("click.sectionSlider", function () {
      $slider.slick("slickPrev");
    });

    $nextBtn.off("click.sectionSlider").on("click.sectionSlider", function () {
      $slider.slick("slickNext");
    });

    $indicators.off("click.sectionSlider").on("click.sectionSlider", "button", function () {
      $slider.slick("slickGoTo", $(this).closest("li").index());
    });

    $toggleBtn.off("click.sectionSlider").on("click.sectionSlider", function () {
      clearTimeout(delayTimer);
      if (isPlaying) {
        pauseSlider();
      } else {
        playSlider();
      }
    });

    return {
      $section: $section,
      $slider: $slider,
      $syncSlider: $syncSlider,
      play: playSlider,
      pause: pauseSlider,
      destroy: function () {
        clearTimeout(delayTimer);
        $slider.off(".sectionSlider");
        $prevBtn.off("click.sectionSlider");
        $nextBtn.off("click.sectionSlider");
        $indicators.off("click.sectionSlider");
        $toggleBtn.off("click.sectionSlider");
        if ($syncSlider.length && $syncSlider.hasClass("slick-initialized")) {
          $syncSlider.slick("unslick");
        }
        if ($slider.hasClass("slick-initialized")) {
          $slider.slick("unslick");
        }
      }
    };
  }

  function initNewsSection() {
    return initSectionSlider({
      section: ".home-news",
      slider: ".news-slider",
      prevBtn: ".js-news-prev",
      nextBtn: ".js-news-next",
      toggleBtn: ".js-news-toggle",
      autoplay: true,
      startDelay: 0,
      slickOptions: {
        adaptiveHeight: true
      }
    });
  }

  function initResearchSection() {
    return initSectionSlider({
      section: ".home-research",
      slider: ".research-visual-slider",
      syncSlider: ".research-story-slider",
      prevBtn: ".js-research-prev",
      nextBtn: ".js-research-next",
      toggleBtn: ".js-research-toggle",
      autoplay: true,
      startDelay: 900,
      slickOptions: {
        variableWidth: true
      }
    });
  }

  function initTodaySection() {
    var $section = $(".home-today");
    var $slider = $section.find(".today-slider");
    if (!$slider.length) return null;

    if (!$slider.data("pcHtml")) {
      $slider.data("pcHtml", $slider.html());
    }

    var instance = null;

    function buildAndMount() {
      var isMobile = window.innerWidth <= 768;
      var nextMode = isMobile ? "mobile" : "pc";
      if ($slider.data("mode") === nextMode && $slider.hasClass("slick-initialized")) {
        return;
      }

      if (instance && typeof instance.destroy === "function") {
        instance.destroy();
      } else if ($slider.hasClass("slick-initialized")) {
        $slider.slick("unslick");
      }

      $slider.html($slider.data("pcHtml"));

      if (isMobile) {
        var $slides = $();
        $slider
          .find(".today-card--interview, .today-card--middle, .today-card__item")
          .each(function () {
            var $card = $(this).clone();
            var $link = $card.find(".today-card__link");
            var categoryText = $.trim($link.find(".today-card__category").text());
            var $media = $link.find(".today-card__media").detach();

            $media.find(".today-card__play").remove();
            if (categoryText === "YouTube") {
              var $imgWrap = $media.find(".today-card__image, .today-card__thumb").first();
              if ($imgWrap.length) {
                $imgWrap.append('<span class="today-card__play" aria-hidden="true"></span>');
              }
            }

            $link.prepend($media);

            $slides = $slides.add(
              $('<div class="today-mobile-slide"></div>').append(
                $('<article class="today-mobile-card"></article>').append($link)
              )
            );
          });
        $slider.empty().append($slides);
      }

      $slider.data("mode", nextMode);

      instance = initSectionSlider({
        section: ".home-today",
        slider: ".today-slider",
        prevBtn: ".js-today-prev",
        nextBtn: ".js-today-next",
        toggleBtn: ".js-today-toggle",
        autoplay: true,
        startDelay: 1800,
        slickOptions: isMobile
          ? {
              variableWidth: true,
              slidesToShow: 1,
              slidesToScroll: 1
            }
          : {
              slidesToShow: 1,
              slidesToScroll: 1
            }
      });
    }

    buildAndMount();

    var resizeTimer = null;
    $(window)
      .off("resize.cauTodaySlider")
      .on("resize.cauTodaySlider", function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(buildAndMount, 200);
      });

    return instance;
  }

  function initServiceSection() {
    var $section = $(".home-service");
    var $slider = $section.find(".service-slider");
    if (!$slider.length) return null;

    var $carousel = $section.find(".carousel").first();
    var $prevBtn = $carousel.find(".js-service-prev");
    var $nextBtn = $carousel.find(".js-service-next");
    var $toggleBtn = $carousel.find(".js-service-toggle");
    var $indicators = $carousel.find(".carousel__indicators");
    var $controls = $prevBtn.add($nextBtn).add($toggleBtn);

    function getMaxVisibleByWidth() {
      var w = window.innerWidth;
      if (w <= 360) return 2;
      if (w <= 768) return 3;
      if (w <= 1024) return 5;
      return 7;
    }

    var instance = initSectionSlider({
      section: ".home-service",
      slider: ".service-slider",
      prevBtn: ".js-service-prev",
      nextBtn: ".js-service-next",
      toggleBtn: ".js-service-toggle",
      autoplay: true,
      startDelay: 2700,
      slickOptions: {
        slidesToShow: 7,
        slidesToScroll: 1,
        centerMode: false,
        infinite: true,
        variableWidth: false,
        mobileFirst: false,
        responsive: [
          {
            breakpoint: 1024,
            settings: {
              slidesToShow: 5,
              slidesToScroll: 1,
              centerMode: false
            }
          },
          {
            breakpoint: 768,
            settings: {
              slidesToShow: 3,
              slidesToScroll: 1,
              centerMode: false
            }
          },
          {
            breakpoint: 360,
            settings: {
              slidesToShow: 2,
              slidesToScroll: 1,
              centerMode: false
            }
          }
        ]
      }
    });

    function updateSpotlight(currentSlide) {
      if (!$slider.hasClass("slick-initialized")) return;
      var slickObj = $slider.slick("getSlick");
      if (!slickObj) return;

      var visibleCount = slickObj.options.slidesToShow || getMaxVisibleByWidth();
      var offset = visibleCount > 1 ? Math.floor((visibleCount - 1) / 2) : 0;
      var activeIdx = typeof currentSlide === "number" ? currentSlide : slickObj.currentSlide || 0;
      var targetSlideIndex = (activeIdx + offset) % slickObj.slideCount;

      // Slick이 infinite 클론 슬라이드를 생성하므로 data-slick-index 기준으로 모두 동기화
      var $allItems = $slider.find(".service-item");
      $allItems.removeClass("is-spotlight");
      $allItems.filter('[data-slick-index="' + targetSlideIndex + '"]').addClass("is-spotlight");
    }

    function syncCarouselAvailability(currentSlide) {
      if (!$slider.hasClass("slick-initialized")) return;
      var slickObj = $slider.slick("getSlick");
      var totalCount = slickObj ? slickObj.slideCount : $slider.find(".service-item").length;
      var maxVisible = getMaxVisibleByWidth();
      var shouldSlide = totalCount > maxVisible;

      if (!shouldSlide) {
        if (instance && typeof instance.pause === "function") {
          instance.pause();
        } else {
          $slider.slick("slickPause");
        }
        $controls
          .addClass("is-disabled")
          .attr("aria-disabled", "true")
          .prop("disabled", true);
        $indicators.addClass("is-disabled");
      } else {
        $controls
          .removeClass("is-disabled")
          .attr("aria-disabled", "false")
          .prop("disabled", false);
        $indicators.removeClass("is-disabled");
      }

      updateSpotlight(currentSlide);
    }

    $slider.off(".serviceGuard");
    $slider.on("init.serviceGuard reInit.serviceGuard breakpoint.serviceGuard", function (e, slick) {
      syncCarouselAvailability(slick ? slick.currentSlide : undefined);
    });
    $slider.on("afterChange.serviceGuard", function (e, slick, currentSlide) {
      updateSpotlight(currentSlide);
    });

    syncCarouselAvailability();

    $(window)
      .off("resize.serviceGuard")
      .on("resize.serviceGuard", function () {
        syncCarouselAvailability();
      });

    return instance;
  }

  function initOverviewSection() {
    var $section = $(".home-overview");
    var $slider = $section.find(".overview-slider");
    if (!$slider.length) return null;

    var pageCount = $slider.find(".overview-page").length;
    var hasMultiplePages = pageCount > 1;

    var $carousel = $section.find(".carousel").first();
    var $controls = $carousel.find(".js-overview-prev, .js-overview-next, .js-overview-toggle");

    var instance = initSectionSlider({
      section: ".home-overview",
      slider: ".overview-slider",
      prevBtn: ".js-overview-prev",
      nextBtn: ".js-overview-next",
      toggleBtn: ".js-overview-toggle",
      autoplay: hasMultiplePages,
      startDelay: 3200,
      slickOptions: {
        slidesToShow: 1,
        slidesToScroll: 1,
        infinite: hasMultiplePages,
        variableWidth: false
      }
    });

    if (!hasMultiplePages) {
      $controls
        .addClass("is-disabled")
        .attr("aria-disabled", "true")
        .prop("disabled", true);
    }

    return instance;
  }

  //Calendar
    function initCalendarSection() {
    var $panel = $(".calendar-panel");
    if (!$panel.length) return null;

    var months = [
      {
        year: "2026",
        month: "12",
        label: "December",
        items: [
          { datetime: "2026-12-01", md: "12.<strong>01</strong>", range: "~ 2027.01.04", text: "2027년 1학기 전공개방모집 희망전공 신청 및 정정" },
          { datetime: "2026-12-01", md: "12.<strong>01</strong>", range: "~ 12.28", text: "2026년 2학기 강의평가 실시" },
          { datetime: "2026-12-02", md: "12.<strong>02</strong>", range: "~ 12.04", text: "2026년 동계 계절학기 수강료 납부(1차)" },
          { datetime: "2026-12-09", md: "12.<strong>09</strong>", range: "~ 12.10", text: "2026년 동계 계절학기 수강료 납부(2차)" },
          { datetime: "2026-12-15", md: "12.<strong>15</strong>", range: "~ 12.21", text: "2026년 2학기 기말시험(16주차)" },
          { datetime: "2026-12-15", md: "12.<strong>15</strong>", range: "~ 12.28", text: "2026년 2학기 성적입력" },
          { datetime: "2026-12-22", md: "12.<strong>22</strong>", range: "~ 2027.02.28", text: "2026년 겨울방학" }
        ]
      }
    ];

    var currentIdx = 0;
    var $monthWrap = $panel.find(".calendar-panel__month");
    var $list = $panel.find(".calendar-list");

    function renderMonth(idx) {
      var data = months[idx];
      if (!data) return;

      $monthWrap.html(
        "<strong>" + data.month + "</strong>" +
        '<span class="calendar-panel__month-meta"><span>' + data.label + "</span><span>" + data.year + "</span></span>"
      );

      var html = data.items.map(function (item) {
        return (
          "<li>" +
            '<time datetime="' + item.datetime + '">' + item.md + "</time>" +
            "<span>" + item.range + "</span>" +
            "<p>" + item.text + "</p>" +
          "</li>"
        );
      }).join("");

      $list.html(html).scrollTop(0);
    }

    $panel.off("click.calendarNav");
    $panel.on("click.calendarNav", ".js-calendar-prev", function () {
      if (months.length <= 1) return;
      currentIdx = (currentIdx - 1 + months.length) % months.length;
      renderMonth(currentIdx);
    });

    $panel.on("click.calendarNav", ".js-calendar-next", function () {
      if (months.length <= 1) return;
      currentIdx = (currentIdx + 1) % months.length;
      renderMonth(currentIdx);
    });
  }


  $(function () {
    initHeroVideo();
    initNewsSection();
    initResearchSection();
    initTodaySection();
    initServiceSection();
    initOverviewSection();
    initCalendarSection();
  });
})(window, window.jQuery);