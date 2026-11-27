function save(){
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    if($('saveinfo')) $('saveinfo').textContent = '✓ 로컬 자동 저장';
    if($('saveBadge')) $('saveBadge').textContent = '✓ 자동 저장 완료';
  } catch(e) {
    if($('saveinfo')) $('saveinfo').textContent = '저장 불가';
    if($('saveBadge')) $('saveBadge').textContent = '저장 실패';
  }
}

