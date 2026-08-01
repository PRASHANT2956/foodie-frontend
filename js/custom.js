// to get current year
function getYear() {
    var el = document.querySelector("#displayYear");
    if (el) el.innerHTML = new Date().getFullYear();
}

getYear();


// isotope js - fixed filter initialization
function initIsotope() {
    var $grid = $(".grid").isotope({
        itemSelector: "[class*='col-sm-6']",
        layoutMode: "fitRows"
    });

    $('.filters_menu li').off('click').on('click', function () {
        $('.filters_menu li').removeClass('active');
        $(this).addClass('active');
        var filterValue = $(this).attr('data-filter');
        $grid.isotope({ filter: filterValue });
    });

    return $grid;
}

// Init on window load for static items (index.html)
$(window).on('load', function () {
    if ($(".grid [class*='col-sm-6']").length > 0) {
        initIsotope();
    }
    // Only init owlCarousel if element exists
    if ($('.owl-carousel').length > 0 && $.fn.owlCarousel) {
        $('.owl-carousel').owlCarousel();
    }
});

// nice select
$(document).ready(function() {
    if ($('select').length > 0 && $.fn.niceSelect) {
        $('select').niceSelect();
    }
});

/** google_map js **/
function myMap() {
    var mapProp = {
        center: new google.maps.LatLng(40.712775, -74.005973),
        zoom: 18,
    };
    var map = new google.maps.Map(document.getElementById("googleMap"), mapProp);
}

// client section owl carousel
$(".client_owl-carousel").owlCarousel({
    loop: true,
    margin: 0,
    dots: false,
    nav: true,
    navText: [],
    autoplay: true,
    autoplayHoverPause: true,
    navText: [
        '<i class="fa fa-angle-left" aria-hidden="true"></i>',
        '<i class="fa fa-angle-right" aria-hidden="true"></i>'
    ],
    responsive: {
        0: {
            items: 1
        },
        768: {
            items: 2
        },
        1000: {
            items: 2
        }
    }
});