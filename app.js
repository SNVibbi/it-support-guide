/* IT Support Guide — renders everything from data/topics.json.
   No content is hard-coded here: add a topic to topics.json and the
   site shows it automatically. Works when served over http(s).
   If opened directly from file://, fetch is blocked and a friendly
   error message is shown instead. */
(function () {
  'use strict';

  var DATA_URL = 'data/topics.json';
  var PROGRESS_KEY = 'itsupport-progress-v1';
  var data = null;

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* ---------- Load data ---------- */
  fetch(DATA_URL).then(function (r) {
    if (!r.ok) { throw new Error('HTTP ' + r.status); }
    return r.json();
  }).then(function (json) {
    data = json;
    init();
  }).catch(function () {
    $('load-error').hidden = false;
  });

  /* ---------- Progress (localStorage) ---------- */
  function loadProgress() {
    try { return JSON.parse(localStorage.getItem(PROGRESS_KEY) || '[]'); }
    catch (e) { return []; }
  }
  function saveProgress(list) {
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(list)); } catch (e) {}
  }
  function progressKey(topicId, idx) { return topicId + ':' + idx; }

  function updateProgressBar() {
    if (!data) { return; }
    var total = 0, done = 0;
    var doneList = loadProgress();
    data.topics.forEach(function (t) {
      (t.topics || []).forEach(function (s, i) {
        total++;
        if (doneList.indexOf(progressKey(t.id, i)) !== -1) { done++; }
      });
    });
    var pct = total ? Math.round(done / total * 100) : 0;
    $('progress-fill').style.width = pct + '%';
    $('progress-bar').setAttribute('aria-valuenow', String(pct));
    $('progress-text').textContent = done + ' of ' + total + ' parts done' + (total && done === total ? ' — nice work!' : '');
  }

  /* ---------- Topic cards + detail ---------- */
  function topicMeta(t) {
    var bits = [];
    if ((t.topics || []).length) { bits.push(t.topics.length + ' key ideas'); }
    if ((t.terms || []).length) { bits.push(t.terms.length + ' terms'); }
    if ((t.quiz || []).length) { bits.push(t.quiz.length + ' quiz questions'); }
    if ((t.interviewQuestions || []).length) { bits.push(t.interviewQuestions.length + ' interview questions'); }
    return bits.join(' · ');
  }

  function renderTopicCards() {
    var wrap = $('topic-cards');
    wrap.innerHTML = data.topics.map(function (t) {
      return '<button type="button" class="topic-card" data-topic="' + esc(t.id) + '">' +
        '<span class="topic-icon" aria-hidden="true">' + esc(t.icon || '') + '</span>' +
        '<h3>' + esc(t.title) + '</h3>' +
        '<p>' + esc(t.short || t.summary || '') + '</p>' +
        '<span class="topic-meta">' + esc(topicMeta(t)) + '</span>' +
        '</button>';
    }).join('');
    wrap.querySelectorAll('.topic-card').forEach(function (btn) {
      btn.addEventListener('click', function () { openTopic(btn.getAttribute('data-topic')); });
    });
  }

  function openTopic(id) {
    var t = data.topics.find(function (x) { return x.id === id; });
    if (!t) { return; }
    document.querySelectorAll('.topic-card').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-topic') === id);
    });
    var detail = $('topic-detail');
    var doneList = loadProgress();
    var html = '<button type="button" class="btn close-btn" id="topic-close">Close</button>' +
      '<h3>' + esc(t.icon || '') + ' ' + esc(t.title) + '</h3>' +
      '<p>' + esc(t.summary || '') + '</p>';

    if ((t.topics || []).length) {
      html += '<h3>Key ideas</h3>';
      t.topics.forEach(function (s, i) {
        var key = progressKey(t.id, i);
        var checked = doneList.indexOf(key) !== -1 ? ' checked' : '';
        var doneCls = checked ? ' done' : '';
        html += '<div class="subtopic' + doneCls + '" data-key="' + esc(key) + '">' +
          '<label><input type="checkbox" data-key="' + esc(key) + '"' + checked + '>' +
          '<span><h4>' + esc(s.title) + '</h4><p>' + esc(s.description) + '</p></span></label></div>';
      });
    }
    if ((t.terms || []).length) {
      html += '<h3>Words to know</h3><dl class="term-list">' +
        t.terms.map(function (term) {
          return '<dt>' + esc(term.term) + '</dt><dd>' + esc(term.definition) + '</dd>';
        }).join('') + '</dl>';
    }
    if ((t.onTheJob || []).length) {
      html += '<h3>On the job</h3><ul class="job-list">' +
        t.onTheJob.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    }
    if ((t.interviewQuestions || []).length) {
      html += '<h3>Interview questions</h3><div class="interview-list">' +
        t.interviewQuestions.map(function (q) {
          return '<details class="interview-item"><summary>' + esc(q.q) + '</summary>' +
            '<p>' + esc(q.answer) + '</p>' +
            '<p class="talk-about"><strong>Talk about:</strong> ' + esc((q.talkAbout || []).join('; ')) + '</p></details>';
        }).join('') + '</div>';
    }
    detail.innerHTML = html;
    detail.hidden = false;
    detail.querySelectorAll('input[type="checkbox"][data-key]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var list = loadProgress();
        var k = cb.getAttribute('data-key');
        if (cb.checked) { if (list.indexOf(k) === -1) { list.push(k); } }
        else { list = list.filter(function (x) { return x !== k; }); }
        saveProgress(list);
        cb.closest('.subtopic').classList.toggle('done', cb.checked);
        updateProgressBar();
      });
    });
    $('topic-close').addEventListener('click', closeTopic);
    detail.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function closeTopic() {
    $('topic-detail').hidden = true;
    $('topic-detail').innerHTML = '';
    document.querySelectorAll('.topic-card').forEach(function (b) { b.classList.remove('active'); });
  }

  /* ---------- Search ---------- */
  function doSearch(query) {
    var box = $('search-results');
    query = (query || '').trim().toLowerCase();
    if (query.length < 2) { box.innerHTML = ''; return; }
    var hits = [];
    function add(topic, label, text) {
      if (hits.length >= 12) { return; }
      if ((label + ' ' + text).toLowerCase().indexOf(query) !== -1) {
        hits.push({ topic: topic, label: label, text: text });
      }
    }
    data.topics.forEach(function (t) {
      add(t, t.title, t.summary || '');
      (t.topics || []).forEach(function (s) { add(t, s.title, s.description); });
      (t.terms || []).forEach(function (term) { add(t, term.term, term.definition); });
      (t.onTheJob || []).forEach(function (x) { add(t, 'On the job', x); });
      (t.interviewQuestions || []).forEach(function (q) { add(t, 'Interview: ' + q.q, q.answer); });
    });
    if (!hits.length) {
      box.innerHTML = '<p>No matches yet. Try a different word, like <strong>password</strong>, <strong>Wi-Fi</strong> or <strong>backup</strong>.</p>';
      return;
    }
    box.innerHTML = hits.map(function (h) {
      return '<div class="search-hit"><strong>' + esc(h.topic.title) + '</strong> — ' + esc(h.label) +
        '<p>' + esc(h.text.length > 180 ? h.text.slice(0, 180) + '…' : h.text) + '</p>' +
        '<button type="button" class="btn" data-open="' + esc(h.topic.id) + '">Open this topic</button></div>';
    }).join('');
    box.querySelectorAll('[data-open]').forEach(function (b) {
      b.addEventListener('click', function () { openTopic(b.getAttribute('data-open')); });
    });
  }

  /* ---------- Quiz ---------- */
  var quizState = { questions: [], answered: 0, correct: 0 };

  function quizTopics() {
    return data.topics.filter(function (t) { return (t.quiz || []).length > 0; });
  }

  function renderQuizSetup() {
    var sel = $('quiz-topic');
    sel.innerHTML = '<option value="all">All topics</option>' + quizTopics().map(function (t) {
      return '<option value="' + esc(t.id) + '">' + esc(t.title) + ' (' + t.quiz.length + ' questions)</option>';
    }).join('');
    $('flash-topic').innerHTML = '<option value="all">All topics</option>' +
      data.topics.filter(function (t) { return (t.terms || []).length > 0; }).map(function (t) {
        return '<option value="' + esc(t.id) + '">' + esc(t.title) + '</option>';
      }).join('');
  }

  function generateQuiz() {
    var topicId = $('quiz-topic').value;
    var count = parseInt($('quiz-count').value, 10) || 10;
    var pool = [];
    if (topicId === 'all') {
      quizTopics().forEach(function (t) {
        t.quiz.forEach(function (q) { pool.push({ q: q, topic: t.title }); });
      });
    } else {
      var t = data.topics.find(function (x) { return x.id === topicId; });
      (t.quiz || []).forEach(function (q) { pool.push({ q: q, topic: t.title }); });
    }
    var picked = shuffle(pool).slice(0, Math.min(count, pool.length));
    quizState = { questions: picked, answered: 0, correct: 0 };
    var area = $('quiz-area');
    area.innerHTML = picked.map(function (item, i) {
      var opts = shuffle(item.q.options.map(function (text, oi) {
        return { text: text, correct: oi === item.q.answer };
      }));
      return '<div class="quiz-q" data-q="' + i + '">' +
        '<h3>Question ' + (i + 1) + ' of ' + picked.length + ' <span class="topic-meta">(' + esc(item.topic) + ')</span></h3>' +
        '<p><strong>' + esc(item.q.q) + '</strong></p>' +
        '<div class="quiz-options">' +
        opts.map(function (o, oi) {
          return '<button type="button" class="quiz-opt" data-correct="' + (o.correct ? '1' : '0') + '" data-q="' + i + '">' + esc(o.text) + '</button>';
        }).join('') + '</div>' +
        '<div class="quiz-explain" hidden></div></div>';
    }).join('') + '<div id="quiz-result"></div>';
    area.querySelectorAll('.quiz-opt').forEach(function (btn) {
      btn.addEventListener('click', function () { answerQuiz(btn); });
    });
    area.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function answerQuiz(btn) {
    var qi = parseInt(btn.getAttribute('data-q'), 10);
    var box = btn.closest('.quiz-q');
    if (box.getAttribute('data-done')) { return; }
    box.setAttribute('data-done', '1');
    var correct = btn.getAttribute('data-correct') === '1';
    box.querySelectorAll('.quiz-opt').forEach(function (b) {
      b.disabled = true;
      if (b.getAttribute('data-correct') === '1') { b.classList.add('correct'); }
    });
    if (!correct) { btn.classList.add('wrong'); }
    var item = quizState.questions[qi];
    var ex = box.querySelector('.quiz-explain');
    ex.innerHTML = '<strong>' + (correct ? 'Correct!' : 'Not quite.') + '</strong> ' + esc(item.q.explanation);
    ex.hidden = false;
    quizState.answered++;
    if (correct) { quizState.correct++; }
    if (quizState.answered === quizState.questions.length) {
      var total = quizState.questions.length;
      var pct = Math.round(quizState.correct / total * 100);
      var msg = pct >= 80 ? 'Excellent work! You really know this.' :
                pct >= 60 ? 'Good job! Review the ones you missed and try again.' :
                'A good start. Read the topic again, then retake the quiz.';
      $('quiz-result').innerHTML = '<div class="quiz-score"><h3>Your score: ' + quizState.correct + ' out of ' + total + ' (' + pct + '%)</h3>' +
        '<p>' + msg + '</p>' +
        '<button type="button" class="btn" id="quiz-retake">Retake quiz</button></div>';
      $('quiz-retake').addEventListener('click', generateQuiz);
    }
  }

  /* ---------- Flashcards ---------- */
  var flash = { deck: [], index: 0 };

  function buildDeck() {
    var topicId = $('flash-topic').value;
    var terms = [];
    data.topics.forEach(function (t) {
      if (topicId === 'all' || t.id === topicId) {
        (t.terms || []).forEach(function (term) { terms.push({ term: term.term, def: term.definition, topic: t.title }); });
      }
    });
    flash.deck = shuffle(terms);
    flash.index = 0;
    showFlash();
  }

  function showFlash() {
    var card = $('flash-card');
    card.classList.remove('flipped');
    if (!flash.deck.length) {
      $('flash-term').textContent = 'No terms in this topic yet.';
      $('flash-definition').textContent = '';
      $('flash-count').textContent = '';
      return;
    }
    var item = flash.deck[flash.index];
    $('flash-term').textContent = item.term;
    $('flash-definition').textContent = item.def;
    $('flash-count').textContent = 'Card ' + (flash.index + 1) + ' of ' + flash.deck.length + ' · ' + item.topic + ' · Tap the card to flip it';
  }

  /* ---------- Interview prep ---------- */
  function renderInterview() {
    var t = data.topics.find(function (x) { return x.id === 'interview-prep'; });
    var list = $('interview-list');
    if (!t || !(t.interviewQuestions || []).length) {
      list.innerHTML = '<p>Interview questions will appear here.</p>';
      return;
    }
    list.innerHTML = t.interviewQuestions.map(function (q) {
      return '<details class="interview-item"><summary>' + esc(q.q) + '</summary>' +
        '<p>' + esc(q.answer) + '</p>' +
        '<p class="talk-about"><strong>Talk about:</strong> ' + esc((q.talkAbout || []).join('; ')) + '</p></details>';
    }).join('');
  }

  /* ---------- Init ---------- */
  function init() {
    renderTopicCards();
    renderQuizSetup();
    renderInterview();
    updateProgressBar();
    buildDeck();

    $('search-input').addEventListener('input', function (e) { doSearch(e.target.value); });
    $('quiz-generate').addEventListener('click', generateQuiz);
    $('flash-topic').addEventListener('change', buildDeck);
    $('flash-shuffle').addEventListener('click', buildDeck);
    $('flash-next').addEventListener('click', function () {
      if (!flash.deck.length) { return; }
      flash.index = (flash.index + 1) % flash.deck.length;
      showFlash();
    });
    $('flash-prev').addEventListener('click', function () {
      if (!flash.deck.length) { return; }
      flash.index = (flash.index - 1 + flash.deck.length) % flash.deck.length;
      showFlash();
    });
    var card = $('flash-card');
    card.addEventListener('click', function () { card.classList.toggle('flipped'); });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.classList.toggle('flipped'); }
    });
  }
})();
