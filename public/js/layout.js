(function (window, $) {
  "use strict";

  var BREAKPOINT_MOBILE_GNB = 1024;
  var NAV_DATA = [
    {
      title: "대학소개",
      groups: [
        {
          heading: "학교법인",
          items: [
            { label: "이사장인사말", href: "#" },
            { label: "역대이사장", href: "#" },
            { label: "법인현황", href: "#" }
          ]
        },
        {
          heading: "총장실",
          items: [
            { label: "인사말", href: "#" },
            { label: "약력", href: "#" },
            { label: "역대총장", href: "#" }
          ]
        },
        { heading: "CAU2030+", href: "#", items: [] },
        {
          heading: "이념 및 역사",
          items: [
            { label: "창학정신과 교훈", href: "#" },
            { label: "교육이념 및 목적", href: "#" },
            { label: "중앙대 역사", href: "#" },
            { label: "역사 영상 아카이브", href: "#", external: true }
          ]
        },
        { heading: "안전·보건목표 및 방침", href: "#", items: [] },
        {
          heading: "대학상징",
          items: [
            { label: "상징", href: "#" },
            { label: "UI", href: "#" }
          ]
        },
        {
          heading: "대학현황",
          items: [
            { label: "대학규정/학칙", href: "#" },
            { label: "대학정보공시", href: "#", external: true },
            { label: "요람", href: "#" },
            { label: "통계연보", href: "#" },
            { label: "대학자체평가 결과", href: "#" },
            { label: "재정정보", href: "#" },
            { label: "입찰공고", href: "#" },
            { label: "채용공고", href: "#" },
            { label: "정보공개", href: "#" },
            { label: "등록금 심의위원회", href: "#" }
          ]
        },
        {
          heading: "대학기관",
          items: [
            { label: "조직도", href: "#" },
            { label: "기능형 부총장", href: "#" },
            { label: "행정기관", href: "#" },
            { label: "부속병원", href: "#" },
            { label: "부설기관", href: "#" },
            { label: "대학언론", href: "#" },
            { label: "대학평의원회", href: "#" },
            { label: "노동조합", href: "#" },
            { label: "교수노동조합", href: "#" },
            { label: "교수협의회", href: "#" },
            { label: "대학교회", href: "#" }
          ]
        },
        {
          heading: "캠퍼스안내",
          items: [
            { label: "캠퍼스맵", href: "#" },
            { label: "캠퍼스VR투어", href: "#", external: true },
            { label: "찾아오시는 길", href: "#" },
            { label: "주차 안내", href: "#" },
            { label: "통합상황실 안내", href: "#" }
          ]
        },
        { heading: "캠퍼스투어 신청", href: "#", items: [] }
      ]
    },
    {
      title: "입학",
      groups: [
        {
          heading: "입학안내",
          items: [
            { label: "수시모집", href: "#" },
            { label: "정시모집", href: "#" },
            { label: "편입학", href: "#" },
            { label: "대학원 입학", href: "#" }
          ]
        }
      ]
    },
    {
      title: "교육",
      groups: [
        {
          heading: "학사·교육과정",
          items: [
            { label: "단과대학·학부", href: "#" },
            { label: "대학원", href: "#" },
            { label: "교양교육", href: "#" }
          ]
        }
      ]
    },
    {
      title: "연구산학",
      groups: [
        {
          heading: "연구·산학협력",
          items: [
            { label: "산학협력단", href: "#" },
            { label: "연구지원", href: "#" },
            { label: "창업지원", href: "#" }
          ]
        }
      ]
    },
    {
      title: "대학생활",
      groups: [
        {
          heading: "학생지원",
          items: [
            { label: "학사일정", href: "#" },
            { label: "장학·등록", href: "#" },
            { label: "기숙사·복지", href: "#" }
          ]
        }
      ]
    },
    {
      title: "CAU TODAY",
      groups: [
        {
          heading: "소식·미디어",
          items: [
            { label: "CAU News", href: "#" },
            { label: "Research", href: "#" },
            { label: "CAU Today", href: "#" }
          ]
        }
      ]
    }
  ];

  function isMobileGnb() {
    return window.innerWidth <= BREAKPOINT_MOBILE_GNB;
  }

  function initNoticeStrip() {
    var $strip = $(".notice-strip");
    var $closeBtn = $strip.find(".notice-strip__close");
    if (!$strip.length || !$closeBtn.length) return;

    $closeBtn.on("click", function () {
      $strip.addClass("is-hidden").attr("hidden", true);
    });
  }

  function initSiteNav() {
    var $header = $(".site-header");
    var $nav = $(".site-nav");
    var $links = $nav.find(".site-nav__links > li > a");
    var $backdrop = $(".site-nav__backdrop");
    var $panel = $(".site-nav__panel");
    var $panelTitle = $panel.find(".site-nav__panel-title");
    var $panelGroups = $panel.find(".site-nav__panel-groups");
    var $panelClose = $panel.find(".js-nav-close");

    var $mobileDrawer = $(".site-nav__drawer");
    var $mobileTabs = $mobileDrawer.find(".site-nav__drawer-tabs button");
    var $mobileBody = $mobileDrawer.find(".site-nav__drawer-body");
    var $mobileClose = $mobileDrawer.find(".js-drawer-close");
    var $mobileTrigger = $(".js-mobile-menu-open");

    if (!$header.length || !$nav.length) return;

    var activeIndex = -1;
    var mobileActiveIndex = 0;
    var lastFocusedEl = null;

    function buildGroupsHtml(groups) {
      return groups.map(function (group) {
        var headingHtml = group.href
          ? '<a href="' + group.href + '">' + group.heading + "</a>"
          : group.heading;

        var itemsHtml = "";
        if (group.items && group.items.length) {
          itemsHtml =
            '<ul class="site-nav__depth3">' +
            group.items.map(function (item) {
              var ext = item.external ? ' <span aria-hidden="true">↗</span>' : "";
              return '<li><a href="' + item.href + '">' + item.label + ext + "</a></li>";
            }).join("") +
            "</ul>";
        }

        return (
          '<div class="site-nav__group">' +
            '<h3 class="site-nav__depth2">' + headingHtml + "</h3>" +
            itemsHtml +
          "</div>"
        );
      }).join("");
    }

    function renderDesktopPanel(idx) {
      var data = NAV_DATA[idx];
      if (!data || !$panel.length) return;

      $panelTitle.text(data.title);
      $panelGroups.html(buildGroupsHtml(data.groups));
    }

    function renderMobileBody(idx) {
      var data = NAV_DATA[idx];
      if (!data || !$mobileBody.length) return;

      var html = data.groups.map(function (group) {
        var hasChildren = group.items && group.items.length > 0;
        var headHtml = hasChildren
          ? '<button type="button" class="site-nav__drawer-depth2 is-open" aria-expanded="true">' + group.heading + "</button>"
          : '<a class="site-nav__drawer-depth2" href="' + (group.href || "#") + '">' + group.heading + "</a>";

        var listHtml = hasChildren
          ? '<ul class="site-nav__depth3">' +
            group.items.map(function (item) {
              var ext = item.external ? ' <span aria-hidden="true">↗</span>' : "";
              return '<li><a href="' + item.href + '">' + item.label + ext + "</a></li>";
            }).join("") +
            "</ul>"
          : "";

        return '<div class="site-nav__drawer-section">' + headHtml + listHtml + "</div>";
      }).join("");

      $mobileBody.html(html).scrollTop(0);
    }

    function setDimmed(state) {
      $header.toggleClass("is-nav-open", state);
      if ($backdrop.length) {
        $backdrop.toggleClass("is-active", state).attr("aria-hidden", String(!state));
      }
    }

    function openDesktopMenu(idx, triggerEl) {
      activeIndex = idx;
      if (triggerEl) lastFocusedEl = triggerEl;

      $links.removeClass("is-active").attr("aria-expanded", "false");
      $links.eq(idx).addClass("is-active").attr("aria-expanded", "true");

      renderDesktopPanel(idx);
      setDimmed(true);
      $panel.addClass("is-open").attr("aria-hidden", "false");
      if ($mobileDrawer.length) {
        $mobileDrawer.removeClass("is-open").attr("aria-hidden", "true");
      }
    }

    function openMobileDrawer(idx, triggerEl) {
      mobileActiveIndex = typeof idx === "number" ? idx : 0;
      if (triggerEl) lastFocusedEl = triggerEl;

      $mobileTabs.removeClass("is-active").attr("aria-selected", "false");
      $mobileTabs.eq(mobileActiveIndex).addClass("is-active").attr("aria-selected", "true");

      renderMobileBody(mobileActiveIndex);
      setDimmed(true);
      $mobileDrawer.addClass("is-open").attr("aria-hidden", "false");
      if ($panel.length) {
        $panel.removeClass("is-open").attr("aria-hidden", "true");
      }
    }

    function closeAllNav(restoreFocus) {
      activeIndex = -1;
      $links.removeClass("is-active").attr("aria-expanded", "false");
      $panel.removeClass("is-open").attr("aria-hidden", "true");
      $mobileDrawer.removeClass("is-open").attr("aria-hidden", "true");
      setDimmed(false);

      if (restoreFocus && lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus();
        lastFocusedEl = null;
      }
    }

    $links.each(function (idx) {
      $(this).attr({
        "aria-expanded": "false",
        "aria-controls": "siteNavPanel"
      });

      $(this).on("click", function (e) {
        e.preventDefault();
        if (isMobileGnb()) {
          openMobileDrawer(idx, this);
        } else if (activeIndex === idx) {
          closeAllNav(false);
        } else {
          openDesktopMenu(idx, this);
        }
      });
    });

    $mobileTrigger.on("click", function () {
      openMobileDrawer(0, this);
    });

    $mobileTabs.on("click", function () {
      var idx = $(this).index();
      mobileActiveIndex = idx;
      $mobileTabs.removeClass("is-active").attr("aria-selected", "false");
      $(this).addClass("is-active").attr("aria-selected", "true");
      renderMobileBody(idx);
    });

    $mobileBody.on("click", "button.site-nav__drawer-depth2", function () {
      var $btn = $(this);
      var expanded = $btn.attr("aria-expanded") === "true";
      $btn.attr("aria-expanded", String(!expanded)).toggleClass("is-open", !expanded);
      $btn.next(".site-nav__depth3").toggleClass("is-collapsed", expanded);
    });

    $panelClose.on("click", function () {
      closeAllNav(true);
    });

    $mobileClose.on("click", function () {
      closeAllNav(true);
    });

    $backdrop.on("click", function () {
      closeAllNav(false);
    });

    $(document).on("keydown.cauLayoutNav", function (e) {
      if (e.key === "Escape" && $header.hasClass("is-nav-open")) {
        closeAllNav(true);
      }
    });

    var resizeTimer = null;
    $(window).on("resize.cauLayoutNav", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (!$header.hasClass("is-nav-open")) return;
        if (isMobileGnb() && $panel.hasClass("is-open")) {
          openMobileDrawer(activeIndex >= 0 ? activeIndex : 0);
        } else if (!isMobileGnb() && $mobileDrawer.hasClass("is-open")) {
          openDesktopMenu(mobileActiveIndex);
        }
      }, 150);
    });
  }

  $(function () {
    initNoticeStrip();
    initSiteNav();
  });
})(window, window.jQuery);
