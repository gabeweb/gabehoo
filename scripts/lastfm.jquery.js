(function ($) {

    function buildLastFmTrackUrl(username, artist, album, trackName) {
        var base = 'https://www.last.fm/user/' + encodeURIComponent(username) + '/library/music/' +
            encodeURIComponent(artist || '');

        if (album) {
            base += '/' + encodeURIComponent(album) + '/' + encodeURIComponent(trackName || '');
        } else {
            base += '/_/' + encodeURIComponent(trackName || '');
        }

        return base + '/';
    }

    var nowPlayingClass = function (elem, options) {
        var $myDiv = elem,
            refresh = parseInt(options.refresh, 10) || 0,
            timer;

        function update(html) {
            $myDiv.html(html);
        }

        function showNotPlaying() {
            if (options.hide) {
                $myDiv.hide();
            } else {
                $myDiv.show();
                update(options.notplayingtext);
            }
        }

        function nowPlayingInterval() {
            var lbUser = options.lbUsername || options.username,
                url = 'https://api.listenbrainz.org/1/user/' + encodeURIComponent(lbUser) + '/playing-now';

            $.ajax({
                url: url,
                dataType: 'json',
                cache: false
            }).done(function (data) {
                var payload = data && data.payload,
                    listens = payload && payload.listens,
                    isPlaying = Boolean(payload && payload.playing_now && listens && listens.length > 0);

                if (isPlaying) {
                    var meta = listens[0].track_metadata || {},
                        artistName = meta.artist_name || '',
                        trackName = meta.track_name || '',
                        albumName = meta.release_name || '';

                    if (artistName && trackName) {
                        var lastfmUser = options.username,
                            artistUrl = 'https://www.last.fm/user/' + encodeURIComponent(lastfmUser) +
                                '/library/music/' + encodeURIComponent(artistName) + '/',
                            trackUrl = buildLastFmTrackUrl(lastfmUser, artistName, albumName, trackName),
                            html = '';

                        if (options.icon) {
                            html += '<img src="' + options.icon + '" class="icon" alt="" />&nbsp;';
                        }

                        html += '<p class="playing-now">' +
                            '<object class="bars"><button class="bar bar1" /><button class="bar bar2" /><button class="bar bar3" /></object>' +
                            '<span class="playing-info">' +
                            '<span class="info-connector"> Artist: </span>' +
                            '<span class="artist"><a href="' + artistUrl + '" target="_blank" rel="noopener noreferrer">' + artistName + '</a></span>' +
                            '<span class="track"><span class="info-connector"> / Track: </span>' +
                            '<a href="' + trackUrl + '" target="_blank" rel="noopener noreferrer">' + trackName + '</a></span>';

                        if (albumName) {
                            var albumUrl = 'https://www.last.fm/user/' + encodeURIComponent(lastfmUser) +
                                '/library/music/' + encodeURIComponent(artistName) + '/' +
                                encodeURIComponent(albumName) + '/';
                            html += '<span class="album"><span class="info-connector"> / Album: </span>' +
                                '<a href="' + albumUrl + '" target="_blank" rel="noopener noreferrer">' + albumName + '</a></span>';
                        }

                        html += '</span></p>';

                        $myDiv.show();
                        update(html);
                        return;
                    }
                }

                showNotPlaying();
            }).fail(function () {
                showNotPlaying();
            });
        }

        if (refresh > 0) {
            timer = window.setInterval(nowPlayingInterval, refresh * 1000);
        }

        nowPlayingInterval();
    };

    $.fn.nowplaying = function (options) {
        var opts = $.extend({}, $.fn.nowplaying.defaults, options);
        if (!opts.username && !opts.lbUsername) {
            return this;
        }
        return this.each(function () {
            nowPlayingClass($(this), opts);
        });
    };

    $.fn.nowplaying.defaults = {
        username: '',
        lbUsername: '',
        refresh: 0,
        icon: false,
        hide: false,
        notplayingtext: 'nothing playing'
    };

}(jQuery));