const search = document.querySelector('#search');
const category = document.querySelector('#category');
const latest = document.querySelector('#latest');
const list = document.querySelector('#issues');
const status = document.querySelector('#status');

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function link(issue, label, className) {
  const anchor = element('a', label, className);
  anchor.href = 'magazines/' + encodeURIComponent(issue.slug) + '/';
  return anchor;
}

function metadata(issue, tag, className) {
  const node = element(tag, '', className);
  const date = element('time', issue.published.replaceAll('-', '.'));
  date.dateTime = issue.published;
  node.append(issue.category + ' · ', date, ' · v' + issue.version);
  return node;
}

function feature(issue) {
  const article = element('article', '', 'feature');
  const cover = link(issue, '', 'cover');
  cover.tabIndex = -1;
  cover.setAttribute('aria-hidden', 'true');
  const image = element('img');
  image.src = issue.cover;
  image.alt = issue.alt;
  cover.append(image);
  const details = element('div', '', 'feature-text');
  const title = element('h3');
  title.append(link(issue, issue.title));
  details.append(metadata(issue, 'p', 'meta'), title,
    element('p', issue.subtitle, 'subtitle'), element('p', issue.description),
    link(issue, '매거진 읽기 →', 'read'));
  article.append(cover, details);
  return article;
}

const normalize = (value) => value.normalize('NFKC').toLocaleLowerCase('ko');

async function loadArchive() {
  try {
    const response = await fetch('data/magazines.json');
    if (!response.ok) throw new Error('Catalog request failed');
    const { issues, categories } = await response.json();
    issues.sort((a, b) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug));
    latest.replaceChildren(issues.length ? feature(issues[0]) : element('p', '발행된 매거진이 없습니다.'));
    for (const name of categories.filter((name) => issues.some((issue) => issue.category === name))) {
      category.add(new Option(name, name));
    }
    function render() {
      const words = normalize(search.value).trim().split(/\s+/).filter(Boolean);
      const matches = issues.filter((issue) => {
        const searchable = normalize([issue.title, issue.subtitle, ...issue.keywords].join(' '));
        return (!category.value || issue.category === category.value) &&
          words.every((word) => searchable.includes(word));
      });
      list.replaceChildren(...matches.map((issue) => {
        const row = element('li');
        row.append(link(issue, issue.title), metadata(issue, 'small'));
        return row;
      }));
      status.textContent = matches.length ? matches.length + '편' : '조건에 맞는 매거진이 없습니다.';
    }
    search.addEventListener('input', render);
    category.addEventListener('change', render);
    document.querySelector('.filters').hidden = false;
    render();
  } catch {
    status.textContent = '전체 목록을 불러오지 못했습니다. 아래 링크로 발행호를 읽을 수 있습니다.';
  }
}

loadArchive();
