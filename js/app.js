// Image Compression Util
function compressImage(file, maxSize, quality, callback) {
  const reader = new FileReader();
  reader.onload = e => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ratio = Math.min(maxSize / img.width, maxSize / img.height, 1);
      canvas.width = img.width * ratio;
      canvas.height = img.height * ratio;
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      callback(canvas.toDataURL('image/jpeg', quality));
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

// App State and Routing

const App = {
    currentScreen: 'home',
    currentUserData: null,
    
    init: function() {
        this.cacheDOM();
        this.bindEvents();
        this.loadTheme();
        this.renderSidebar();
        
        const session = DataStore.getCurrentUser();
        if (!session) {
            this.navigate('login');
        } else if (session.role === 'admin') {
            this.navigate('home');
        } else if (session.role === 'member') {
            this.navigate('memberHome', { memberId: session.memberId });
        }
    },

    cacheDOM: function() {
        this.mainContent = document.getElementById('main-content');
        this.sidebar = document.getElementById('sidebar');
        this.themeToggle = document.getElementById('theme-toggle');
        this.sidebarMemberList = document.getElementById('sidebar-member-list');
        this.modalContainer = document.getElementById('modal-container');
    },

    bindEvents: function() {
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        document.getElementById('btn-add-member-sidebar')?.addEventListener('click', () => this.navigate('registerMember'));
        document.getElementById('btn-backup')?.addEventListener('click', () => this.exportDataToCSV());

        const sidebarSearch = document.getElementById('sidebar-search-input');
        if (sidebarSearch) {
            sidebarSearch.addEventListener('input', (e) => {
                const members = Components.filterMembers(DataStore.getMembers(), e.target.value);
                this.sidebarMemberList.innerHTML = Components.renderMemberList(members, true);
                this.bindSidebarItems();
            });
        }
    },

    bindSidebarItems: function() {
        const items = this.sidebarMemberList.querySelectorAll('.member-list-item');
        items.forEach(item => {
            item.addEventListener('click', (e) => {
                const id = e.currentTarget.dataset.id;
                this.navigate('profile', { memberId: id });
            });
        });
    },

    loadTheme: function() {
        const settings = DataStore.getData().settings;
        if (settings.theme === 'dark') {
            document.body.classList.add('dark-mode');
            document.body.classList.remove('light-mode');
            this.themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        } else {
            document.body.classList.add('light-mode');
            document.body.classList.remove('dark-mode');
            this.themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        }
    },

    toggleTheme: function() {
        const isDark = document.body.classList.contains('dark-mode');
        const newTheme = isDark ? 'light' : 'dark';
        
        if (isDark) {
            document.body.classList.replace('dark-mode', 'light-mode');
            this.themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        } else {
            document.body.classList.replace('light-mode', 'dark-mode');
            this.themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        }

        const data = DataStore.getData();
        data.settings.theme = newTheme;
        DataStore.saveData(data);
    },

    navigate: function(screenName, params = {}) {
        this.currentScreen = screenName;
        this.mainContent.innerHTML = ''; // Clear current screen

        switch (screenName) {
            case 'home':
                this.renderHomeScreen();
                break;
            case 'memberHome':
                this.renderMemberHomeScreen(params.memberId);
                break;
            case 'login':
                this.renderLoginScreen();
                break;
            case 'profile':
                this.renderProfileScreen(params.memberId);
                break;
            case 'todayWorkout':
                this.renderTodayWorkoutScreen(params.memberId);
                break;
            case 'calendar':
                this.renderCalendarScreen(params.memberId);
                break;
            case 'registerMember':
                this.renderRegisterScreen();
                break;
            case 'editMember':
                this.renderRegisterScreen(params.memberId);
                break;
            case 'history':
                this.renderHistoryScreen(params.memberId, params.date);
                break;
            case 'diet':
                this.renderDietScreen(params.memberId, params.date);
                break;
            case 'routine':
                this.renderRoutineScreen(params.memberId);
                break;
            default:
                this.mainContent.innerHTML = '<h2>Screen Not Found</h2>';
        }

        this.renderSidebar();
    },

    renderSidebar: function() {
        const query = document.getElementById('sidebar-search-input')?.value || '';
        const members = Components.filterMembers(DataStore.getMembers(), query);
        this.sidebarMemberList.innerHTML = Components.renderMemberList(members, true);
        this.bindSidebarItems();
    },

    renderHomeScreen: function() {
        const members = DataStore.getMembers();
        
        const html = `
            <div class="screen home-screen" style="padding: 20px;">
                <header class="screen-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <h1 style="color: var(--primary);">FitManager Pro</h1>
                    <div>
                        <button id="btn-add-member" class="btn btn-primary"><i class="fas fa-plus"></i> 회원 추가</button>
                        <button id="btn-logout" class="btn" style="background: var(--bg-color); color: var(--danger); border: 1px solid var(--border-color); margin-left: 8px;">로그아웃</button>
                    </div>
                </header>
                <div class="search-bar" style="margin-bottom: 20px;">
                    <input type="text" id="home-search" placeholder="이름 검색..." style="width: 100%; padding: 12px; border-radius: var(--radius); border: 1px solid var(--border-color); background-color: var(--card-bg); color: var(--text-main);" />
                </div>
                <div id="home-member-list" class="main-member-list" style="display: flex; flex-direction: column; gap: 12px;">
                    <!-- Rendered by JS -->
                </div>
            </div>
        `;
        
        this.mainContent.innerHTML = html;
        document.getElementById('btn-add-member').addEventListener('click', () => this.navigate('registerMember'));
        document.getElementById('btn-logout').addEventListener('click', () => {
            DataStore.clearCurrentUser();
            this.navigate('login');
        });
        
        const renderList = (mList) => {
            const listEl = document.getElementById('home-member-list');
            listEl.innerHTML = Components.renderMemberCards(mList);
            
            const cards = listEl.querySelectorAll('.member-card');
            cards.forEach(card => {
                // Click card
                card.addEventListener('click', (e) => {
                    if(!e.target.closest('button')) {
                        const id = e.currentTarget.dataset.id;
                        this.navigate('profile', { memberId: id });
                    }
                });
                
                // Record btn
                const recordBtn = card.querySelector('.btn-record');
                if(recordBtn) {
                    recordBtn.addEventListener('click', (e) => {
                        const id = e.currentTarget.closest('.member-card').dataset.id;
                        this.navigate('todayWorkout', { memberId: id });
                    });
                }
                
                // Context Menu / Long Press
                let timer = null;
                const startPress = (e) => {
                    timer = setTimeout(() => this.showCardMenu(e, card.dataset.id), 500);
                };
                const cancelPress = () => { if(timer) clearTimeout(timer); };
                
                card.addEventListener('touchstart', startPress);
                card.addEventListener('touchend', cancelPress);
                card.addEventListener('touchmove', cancelPress);
                card.addEventListener('mousedown', startPress);
                card.addEventListener('mouseup', cancelPress);
                card.addEventListener('mouseleave', cancelPress);
                card.addEventListener('contextmenu', (e) => {
                    e.preventDefault();
                    this.showCardMenu(e, card.dataset.id);
                });
            });
        };

        renderList(members);
        
        document.getElementById('home-search').addEventListener('input', (e) => {
            renderList(Components.filterMembers(DataStore.getMembers(), e.target.value));
        });
    },

    showCardMenu: function(event, memberId) {
        // Remove existing popups
        document.querySelectorAll('.card-menu-popup').forEach(el => el.remove());
        
        const popup = document.createElement('div');
        popup.className = 'card-menu-popup';
        popup.style.cssText = `position: fixed; top: ${event.clientY || event.touches[0].clientY}px; left: ${event.clientX || event.touches[0].clientX}px; background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 8px; box-shadow: var(--shadow); z-index: 1000; overflow: hidden;`;
        
        popup.innerHTML = `
            <div class="menu-item edit-btn" style="padding: 12px 20px; border-bottom: 1px solid var(--border-color); cursor: pointer; color: var(--text-main);">수정</div>
            <div class="menu-item delete-btn" style="padding: 12px 20px; cursor: pointer; color: var(--danger);">삭제</div>
        `;
        
        document.body.appendChild(popup);
        
        popup.querySelector('.edit-btn').addEventListener('click', () => {
            popup.remove();
            this.navigate('editMember', { memberId });
        });
        
        popup.querySelector('.delete-btn').addEventListener('click', () => {
            popup.remove();
            if (confirm('정말 삭제하시겠습니까? 관련 데이터가 모두 지워집니다.')) {
                DataStore.deleteMember(memberId);
                this.navigate('home');
            }
        });

        // Close when clicking outside
        setTimeout(() => {
            const clickAway = () => { popup.remove(); document.removeEventListener('click', clickAway); };
            document.addEventListener('click', clickAway);
        }, 0);
    },

    renderProfileScreen: function(memberId) {
        const member = DataStore.getMembers().find(m => m.id === memberId);
        if(!member) return;
        
        const measurements = DataStore.getMemberMeasurements(memberId);
        let latest = measurements[measurements.length - 1] || { weight: '-', muscle: '-', fat: '-' };
        let bmi = (latest.weight !== '-' && member.height) ? (latest.weight / ((member.height/100)*(member.height/100))).toFixed(1) : '-';

        const html = `
            <div class="screen profile-screen" style="padding: 20px;">
                <header class="screen-header" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px;">
                    <div style="display: flex; align-items: center; gap: 16px;">
                        <button id="back-btn" class="icon-btn"><i class="fas fa-arrow-left"></i></button>
                        <h1 style="margin: 0;">${member.name} 프로필</h1>
                    </div>
                </header>

                <div class="card" style="background: var(--card-bg); border-radius: var(--radius); padding: 20px; box-shadow: var(--shadow); margin-bottom: 24px;">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                        <div><div style="color:var(--text-muted); font-size:12px;">생년월일</div><div style="font-weight:600;">${member.birthDate}</div></div>
                        <div><div style="color:var(--text-muted); font-size:12px;">성별</div><div style="font-weight:600;">${member.gender === 'male' ? '남성' : '여성'}</div></div>
                        <div><div style="color:var(--text-muted); font-size:12px;">키</div><div style="font-weight:600;">${member.height} cm</div></div>
                        <div><div style="color:var(--text-muted); font-size:12px;">체중</div><div style="font-weight:600;">${latest.weight} kg</div></div>
                        <div><div style="color:var(--text-muted); font-size:12px;">골격근량</div><div style="font-weight:600;">${latest.muscle} kg</div></div>
                        <div><div style="color:var(--text-muted); font-size:12px;">체지방률</div><div style="font-weight:600;">${latest.fat} %</div></div>
                        <div><div style="color:var(--text-muted); font-size:12px;">BMI</div><div style="font-weight:600;">${bmi}</div></div>
                        <div><div style="color:var(--text-muted); font-size:12px;">목표</div><div style="font-weight:600;">${(member.target||[]).join(', ')}</div></div>
                    </div>
                </div>

                <div class="card" style="background: var(--card-bg); border-radius: var(--radius); padding: 20px; box-shadow: var(--shadow); margin-bottom: 24px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                        <h3 style="margin:0;">신체 변화 차트</h3>
                        <select id="chart-type" style="padding: 6px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main);">
                            <option value="weight">체중</option>
                            <option value="muscle">골격근량</option>
                            <option value="fat">체지방률</option>
                        </select>
                    </div>
                    <div style="display: flex; gap: 8px; margin-bottom: 16px;">
                        <button class="btn btn-filter" data-period="1" style="flex:1; padding: 6px; font-size: 13px;">1개월</button>
                        <button class="btn btn-filter" data-period="3" style="flex:1; padding: 6px; font-size: 13px;">3개월</button>
                        <button class="btn btn-filter" data-period="6" style="flex:1; padding: 6px; font-size: 13px;">6개월</button>
                        <button class="btn btn-filter active" data-period="all" style="flex:1; padding: 6px; font-size: 13px; background: var(--primary); color: white;">전체</button>
                    </div>
                    <div style="height: 250px; position: relative;">
                        <canvas id="profile-chart"></canvas>
                    </div>
                </div>

                ${Components.renderBodyPhotoSection(DataStore.getBodyPhotos(memberId))}

                <button id="btn-add-measure" class="btn btn-primary w-100" style="margin-bottom: 16px;"><i class="fas fa-plus"></i> 오늘 측정값 입력</button>
                <div style="display: flex; gap: 12px; margin-bottom: 16px;">
                    <button id="btn-routine-manage" class="btn w-100" style="background: var(--bg-color); color: var(--text-main); border: 1px solid var(--border-color);">루틴 관리</button>
                    <button id="btn-diet-manage" class="btn w-100" style="background: var(--bg-color); color: var(--text-main); border: 1px solid var(--border-color);">식단 관리</button>
                </div>
            </div>
        `;
        this.mainContent.innerHTML = html;
        document.getElementById('back-btn').addEventListener('click', () => this.navigate('home'));
        document.getElementById('btn-routine-manage').addEventListener('click', () => this.navigate('routine', { memberId }));
        document.getElementById('btn-diet-manage').addEventListener('click', () => {
            const d = new Date().toISOString().split('T')[0];
            this.navigate('diet', { memberId, date: d });
        });
        
        // Measure Modal
        document.getElementById('btn-add-measure').addEventListener('click', () => {
            this.modalContainer.innerHTML = Components.renderMeasurementModal();
            this.modalContainer.classList.remove('hidden');
            
            document.querySelector('.btn-cancel').addEventListener('click', () => this.modalContainer.classList.add('hidden'));
            document.getElementById('btn-save-measurement').addEventListener('click', () => {
                const date = document.getElementById('measure-date').value;
                const weight = document.getElementById('measure-weight').value;
                const muscle = document.getElementById('measure-muscle').value;
                const fat = document.getElementById('measure-fat').value;
                DataStore.addMeasurement({ memberId, date, weight, muscle, fat });
                this.modalContainer.classList.add('hidden');
                this.navigate('profile', { memberId });
            });
        });

        // Charts
        const renderChartData = (period, type) => {
            let filtered = [...measurements];
            if (period !== 'all') {
                const cutoff = new Date();
                cutoff.setMonth(cutoff.getMonth() - parseInt(period));
                filtered = filtered.filter(m => new Date(m.date) >= cutoff);
            }
            if(filtered.length > 0) {
                ChartManager.renderChart('profile-chart', type, filtered);
            }
        };

        if(measurements.length > 0) {
            let curType = 'weight';
            let curPeriod = 'all';
            renderChartData(curPeriod, curType);
            
            document.getElementById('chart-type').addEventListener('change', (e) => {
                curType = e.target.value;
                renderChartData(curPeriod, curType);
            });

            document.querySelectorAll('.btn-filter').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    document.querySelectorAll('.btn-filter').forEach(b => {
                        b.style.background = ''; b.style.color = ''; b.classList.remove('active');
                    });
                    e.target.style.background = 'var(--primary)';
                    e.target.style.color = 'white';
                    e.target.classList.add('active');
                    curPeriod = e.target.dataset.period;
                    renderChartData(curPeriod, curType);
                });
            });
        }
        
        this.bindBodyPhotoGallery(memberId);
    },

    renderRegisterScreen: function(memberId = null) {
        const member = memberId ? DataStore.getMembers().find(m => m.id === memberId) : null;
        
        const html = `
            <div class="screen register-screen" style="padding: 20px;">
                <header class="screen-header" style="display: flex; align-items: center; gap: 16px; margin-bottom: 24px;">
                    <button id="back-btn" class="icon-btn"><i class="fas fa-arrow-left"></i></button>
                    <h1 style="flex: 1;">${member ? '회원 수정' : '회원 등록'}</h1>
                </header>

                <div class="form-container" style="background: var(--card-bg); border-radius: var(--radius); padding: 20px; box-shadow: var(--shadow);">
                    <form id="register-form">
                        <div style="margin-bottom: 16px;">
                            <label style="display: block; margin-bottom: 8px; font-weight: 600;">이름</label>
                            <input type="text" id="reg-name" required value="${member? member.name : ''}" style="width:100%; padding:12px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-color); color:var(--text-main);">
                        </div>
                        <div style="margin-bottom: 16px; display: flex; gap: 16px;">
                            <div style="flex:1;">
                                <label style="display: block; margin-bottom: 8px; font-weight: 600;">성별</label>
                                <select id="reg-gender" style="width:100%; padding:12px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-color); color:var(--text-main);">
                                    <option value="male" ${member&&member.gender==='male'?'selected':''}>남성</option>
                                    <option value="female" ${member&&member.gender==='female'?'selected':''}>여성</option>
                                </select>
                            </div>
                            <div style="flex:1;">
                                <label style="display: block; margin-bottom: 8px; font-weight: 600;">키 (cm)</label>
                                <input type="number" id="reg-height" value="${member? member.height : ''}" style="width:100%; padding:12px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-color); color:var(--text-main);">
                            </div>
                        </div>
                        <div style="margin-bottom: 16px;">
                            <label style="display: block; margin-bottom: 8px; font-weight: 600;">생년월일 (YYYY-MM-DD)</label>
                            <input type="text" id="reg-birthdate" placeholder="예: 1990-01-01" maxlength="10" value="${member? member.birthDate : ''}" style="width:100%; padding:12px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-color); color:var(--text-main);">
                        </div>
                        <div style="margin-bottom: 24px;">
                            <label style="display: block; margin-bottom: 8px; font-weight: 600;">목표</label>
                            <input type="text" id="reg-target" value="${member? (member.target||[]).join(', ') : ''}" placeholder="예: 다이어트, 근력 강화" style="width:100%; padding:12px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-color); color:var(--text-main);">
                        </div>
                        <hr style="border: 0; border-top: 1px solid var(--border-color); margin-bottom: 24px;">
                        <h4 style="margin-bottom: 16px;">로그인 설정</h4>
                        <div style="margin-bottom: 16px;">
                            <label style="display: block; margin-bottom: 8px; font-weight: 600;">초기 비밀번호 (숫자 4~6자리)</label>
                            <input type="password" id="reg-password" placeholder="비밀번호 설정" style="width:100%; padding:12px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-color); color:var(--text-main);">
                        </div>
                        <div style="margin-bottom: 24px;">
                            <label style="display: block; margin-bottom: 8px; font-weight: 600;">비밀번호 확인</label>
                            <input type="password" id="reg-password-confirm" placeholder="비밀번호 재입력" style="width:100%; padding:12px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-color); color:var(--text-main);">
                        </div>
                        <button type="submit" class="btn btn-primary w-100">${member ? '수정하기' : '저장하기'}</button>
                    </form>
                </div>
            </div>
        `;
        this.mainContent.innerHTML = html;
        document.getElementById('back-btn').addEventListener('click', () => this.navigate('home'));
        
        document.getElementById('reg-birthdate').addEventListener('input', function() {
            let val = this.value.replace(/\D/g, '');
            if (val.length > 4 && val.length <= 6) val = val.slice(0,4) + '-' + val.slice(4);
            else if (val.length > 6) val = val.slice(0,4) + '-' + val.slice(4,6) + '-' + val.slice(6,8);
            this.value = val;
        });

        document.getElementById('register-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const pw = document.getElementById('reg-password').value;
            const pwConfirm = document.getElementById('reg-password-confirm').value;
            
            if (pw && pw !== pwConfirm) {
                alert('비밀번호가 일치하지 않습니다.');
                return;
            }

            const data = {
                name: document.getElementById('reg-name').value,
                gender: document.getElementById('reg-gender').value,
                height: document.getElementById('reg-height').value,
                birthDate: document.getElementById('reg-birthdate').value,
                target: document.getElementById('reg-target').value.split(',').map(s=>s.trim()).filter(Boolean)
            };
            
            let mId = memberId;
            if(member) {
                DataStore.updateMember(memberId, data);
            } else {
                data.lastWorkout = '-';
                const newM = DataStore.addMember(data);
                mId = newM.id;
            }
            
            if (pw) {
                DataStore.setMemberPassword(mId, pw);
            }
            this.navigate('home');
        });
    },

    renderTodayWorkoutScreen: function(memberId) {
        const member = DataStore.getMembers().find(m => m.id === memberId);
        if(!member) return;

        const dateObj = new Date();
        const todayDateStr = dateObj.toISOString().split('T')[0];
        const dateStr = dateObj.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });
        const dayOfWeek = (dateObj.getDay() === 0 ? 7 : dateObj.getDay()).toString(); // 1~7

        // 1. Get today's routines
        const allRoutines = DataStore.getRoutines(memberId);
        const todayRoutines = allRoutines.filter(r => !r.days || r.days.length === 0 || r.days.includes(dayOfWeek));
        
        // 2. Load today's records
        const todayRecords = DataStore.getRecords(memberId, todayDateStr);

        // 3. Load today's meals
        const todayMeals = DataStore.getMeals(memberId, todayDateStr);
        const mealSum = { breakfast:0, lunch:0, dinner:0, snack:0 };
        let totalKcal = 0;
        todayMeals.forEach(m => {
            mealSum[m.mealType] += m.totalCalories || 0;
            totalKcal += m.totalCalories || 0;
        });

        const buildContent = () => {
            if(todayRoutines.length === 0) {
                return `
                    <div style="text-align:center; padding: 40px; color: var(--text-muted);">
                        오늘 등록된 운동이 없습니다.<br><br>
                        <button id="nav-btn-routine" class="btn btn-primary" style="margin-top: 10px;">+ 운동 추가</button>
                    </div>
                `;
            } else {
                return todayRoutines.map(routine => {
                    const record = todayRecords.find(r => r.routineId === routine.id);
                    return Components.renderWorkoutItem(routine, record);
                }).join('');
            }
        };

        const lessonNote = DataStore.getLessonNote(memberId, todayDateStr);
        const initialComment = lessonNote ? lessonNote.comment : '';

        const html = `
            <div class="screen workout-screen" style="padding: 20px;">
                <header class="screen-header" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px;">
                    <div style="display: flex; align-items: center; gap: 16px;">
                        <button id="back-btn" class="icon-btn"><i class="fas fa-arrow-left"></i></button>
                        <div>
                            <h1 style="font-size: 20px; margin: 0;">${member.name}</h1>
                            <div style="color: var(--text-muted); font-size: 14px;">${dateStr}</div>
                        </div>
                    </div>
                    <button class="icon-btn" id="btn-calendar" style="font-size: 24px; color: var(--primary);"><i class="far fa-calendar-alt"></i></button>
                </header>

                <div class="progress-bar-container" style="background: var(--card-bg); border-radius: var(--radius); padding: 20px; box-shadow: var(--shadow); margin-bottom: 24px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-weight: 600;">
                        <span>오늘의 달성률</span>
                        <span id="workout-progress-text">0%</span>
                    </div>
                    <div style="width: 100%; height: 12px; background: var(--bg-color); border-radius: 6px; overflow: hidden;">
                        <div id="workout-progress-fill" style="width: 0%; height: 100%; background: var(--primary); transition: width 0.3s ease;"></div>
                    </div>
                </div>

                <div class="workout-list" id="workout-list">
                    ${buildContent()}
                </div>

                <div class="card" style="background: var(--card-bg); border-radius: var(--radius); padding: 20px; box-shadow: var(--shadow); margin-top: 24px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                        <h3 style="margin:0;">오늘의 식단 요약</h3>
                        <span style="font-weight: 700; color: var(--primary);">${totalKcal} kcal</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; font-size: 13px; color: var(--text-muted); margin-bottom: 16px;">
                        <div>🌅 아침: ${mealSum.breakfast}kcal</div>
                        <div>☀️ 점심: ${mealSum.lunch}kcal</div>
                        <div>🌙 저녁: ${mealSum.dinner}kcal</div>
                        <div>🍎 간식: ${mealSum.snack}kcal</div>
                    </div>
                    <button id="btn-nav-diet" class="btn w-100" style="background: var(--bg-color); color: var(--text-main); border: 1px solid var(--border-color);">식단 상세 기록</button>
                </div>

                <div class="card" style="background: var(--card-bg); border-radius: var(--radius); padding: 20px; box-shadow: var(--shadow); margin-top: 24px;">
                    <h3 style="margin-top:0; margin-bottom: 16px;">📸 오늘의 바디 포토 (선택)</h3>
                    <div style="display: flex; gap: 8px; margin-bottom: 12px;">
                        <button type="button" class="btn w-100" id="btn-body-cam" style="background: var(--bg-color); color: var(--text-main); border: 1px solid var(--border-color);"><i class="fas fa-camera"></i> 촬영</button>
                        <button type="button" class="btn w-100" id="btn-body-gal" style="background: var(--bg-color); color: var(--text-main); border: 1px solid var(--border-color);"><i class="far fa-images"></i> 갤러리</button>
                    </div>
                    <input type="file" id="body-cam-in" accept="image/*" capture="environment" style="display: none;">
                    <input type="file" id="body-gal-in" accept="image/*" style="display: none;">
                    
                    <div id="body-photo-preview" style="display: none; width: 100%; border-radius: 8px; overflow: hidden; margin-bottom: 12px; border: 1px solid var(--border-color);">
                        <img src="" style="width: 100%; max-height: 200px; object-fit: contain; display: block;">
                    </div>
                    <input type="hidden" id="body-photo-b64" value="">
                    
                    <textarea id="body-photo-memo" placeholder="사진에 대한 메모를 남겨보세요 (선택)" style="width: 100%; height: 60px; padding: 10px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main); resize: none;"></textarea>
                </div>

                <div style="margin-top: 30px;">
                    <label style="font-weight: 600; display: block; margin-bottom: 8px;">트레이너 코멘트</label>
                    <textarea id="today-comment" style="width: 100%; height: 100px; padding: 12px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main); resize: none;">${initialComment}</textarea>
                </div>
                
                <div style="margin-top: 20px;">
                    <button id="btn-save-record" class="btn btn-primary w-100" style="padding: 16px; font-size: 18px;" ${todayRoutines.length===0?'disabled':''}>기록 저장</button>
                </div>

                <!-- Toast Notification Container -->
                <div id="toast-container" style="position: fixed; bottom: 80px; left: 50%; transform: translateX(-50%); background: rgba(0,0,0,0.8); color: white; padding: 12px 24px; border-radius: 30px; z-index: 1000; font-weight: 600; opacity: 0; transition: opacity 0.3s pointer-events:none;"></div>
            </div>
        `;
        this.mainContent.innerHTML = html;

        document.getElementById('back-btn').addEventListener('click', () => this.navigate('home'));
        document.getElementById('btn-calendar').addEventListener('click', () => this.navigate('calendar', {memberId}));
        document.getElementById('btn-nav-diet')?.addEventListener('click', () => this.navigate('diet', {memberId, date: todayDateStr}));

        // Body Photo Logic
        const bCam = document.getElementById('btn-body-cam');
        const bGal = document.getElementById('btn-body-gal');
        const bCamIn = document.getElementById('body-cam-in');
        const bGalIn = document.getElementById('body-gal-in');
        const bPrev = document.getElementById('body-photo-preview');
        const bB64 = document.getElementById('body-photo-b64');

        const readBodyImg = (file) => {
            if(!file) return;
            compressImage(file, 800, 0.7, (b64) => {
                bB64.value = b64;
                bPrev.querySelector('img').src = b64;
                bPrev.style.display = 'block';
            });
        };
        bCam?.addEventListener('click', () => bCamIn.click());
        bGal?.addEventListener('click', () => bGalIn.click());
        bCamIn?.addEventListener('change', e => readBodyImg(e.target.files[0]));
        bGalIn?.addEventListener('change', e => readBodyImg(e.target.files[0]));

        if (todayRoutines.length === 0) {
            document.getElementById('nav-btn-routine')?.addEventListener('click', () => this.navigate('routine', {memberId}));
        } else {
            const updateProgress = () => {
                const total = todayRoutines.length;
                const checked = document.querySelectorAll('.workout-checkbox:checked').length;
                const rate = total > 0 ? Math.round((checked / total) * 100) : 0;
                document.getElementById('workout-progress-text').innerText = rate + '%';
                document.getElementById('workout-progress-fill').style.width = rate + '%';
            };

            document.querySelectorAll('.workout-checkbox').forEach(cb => {
                cb.addEventListener('change', (e) => {
                    const card = e.target.closest('.workout-item-card');
                    if (e.target.checked) {
                        card.classList.add('checked');
                        card.querySelector('div[style*="font-size: 16px"]').style.textDecoration = 'line-through';
                        card.querySelector('div[style*="font-size: 16px"]').style.color = 'var(--text-muted)';
                    } else {
                        card.classList.remove('checked');
                        card.querySelector('div[style*="font-size: 16px"]').style.textDecoration = 'none';
                        card.querySelector('div[style*="font-size: 16px"]').style.color = 'var(--text-main)';
                    }
                    updateProgress();
                });
            });

            updateProgress(); // initial Call
            
            document.getElementById('btn-save-record').addEventListener('click', () => {
                let allChecked = true;
                document.querySelectorAll('.workout-item-card').forEach(card => {
                    const routineId = card.dataset.routineId;
                    const checked = card.querySelector('.workout-checkbox').checked;
                    const completedSets = card.querySelector('.workout-sets-input').value;
                    const memo = card.querySelector('.workout-memo-input').value;
                    if(!checked) allChecked = false;
                    
                    const existingRecord = todayRecords.find(r => r.routineId === routineId);
                    if (existingRecord) {
                        DataStore.updateRecord(existingRecord.id, { checked, completedSets, memo });
                    } else {
                        DataStore.addRecord({ memberId, date: todayDateStr, routineId, checked, completedSets, memo });
                    }
                });

                DataStore.saveLessonNote(memberId, todayDateStr, document.getElementById('today-comment').value);
                
                // Update member lastWorkout date
                DataStore.updateMember(memberId, { lastWorkout: todayDateStr });
                
                // Save Body Photo if selected
                const b64Val = document.getElementById('body-photo-b64').value;
                if (b64Val) {
                    const bMemo = document.getElementById('body-photo-memo').value;
                    DataStore.addBodyPhoto(memberId, todayDateStr, b64Val, bMemo);
                }

                if (allChecked && typeof confetti === 'function') {
                    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
                }

                const toast = document.getElementById('toast-container');
                toast.innerText = '기록이 저장되었습니다 🎉';
                toast.style.opacity = '1';
                setTimeout(() => {
                    toast.style.opacity = '0';
                    setTimeout(() => this.navigate('home'), 300);
                }, 1500);
            });
        }
    },

    renderCalendarScreen: function(memberId) {
        const member = DataStore.getMembers().find(m => m.id === memberId);
        if(!member) return;

        let currentYear = new Date().getFullYear();
        let currentMonth = new Date().getMonth() + 1; // 1-12

        const buildCalendarHtml = () => {
            const firstDay = new Date(currentYear, currentMonth - 1, 1).getDay();
            const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
            const workoutDates = DataStore.getWorkoutDates(memberId).filter(d => d.date.startsWith(`${currentYear}-${String(currentMonth).padStart(2,'0')}`));
            
            let html = '';
            for(let i = 0; i < firstDay; i++) {
                html += `<div></div>`;
            }
            for(let d = 1; d <= daysInMonth; d++) {
                const curDateStr = `${currentYear}-${String(currentMonth).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
                const info = workoutDates.find(w => w.date === curDateStr);
                html += Components.renderCalendarDay(d, curDateStr, info);
            }
            return html;
        };

        const renderCalendarGrid = () => {
            document.getElementById('cal-month-header').innerText = `${currentYear}년 ${currentMonth}월`;
            document.getElementById('cal-grid').innerHTML = buildCalendarHtml();
            
            // bind cell clicks
            document.querySelectorAll('.calendar-day').forEach(cell => {
                cell.addEventListener('click', (e) => {
                    this.navigate('history', { memberId, date: e.currentTarget.dataset.date });
                });
            });

            // Update Summary
            const workoutDatesTotal = DataStore.getWorkoutDates(memberId);
            const mData = workoutDatesTotal.filter(d => d.date.startsWith(`${currentYear}-${String(currentMonth).padStart(2,'0')}`));
            const totalDays = mData.length;
            const avgRate = totalDays > 0 ? Math.round(mData.reduce((sum, d) => sum + d.achieveRate, 0) / totalDays) : 0;
            
            // Streak computation
            let streak = 0;
            const todayStr = new Date().toISOString().split('T')[0];
            let checkDate = new Date();
            let arrDatesStr = workoutDatesTotal.map(w => w.date);
            
            while(true) {
                let ds = checkDate.toISOString().split('T')[0];
                if(arrDatesStr.includes(ds)) streak++;
                else if (ds !== todayStr) break; 
                checkDate.setDate(checkDate.getDate() - 1);
            }

            document.getElementById('cal-total-days').innerText = totalDays + '일';
            document.getElementById('cal-avg-rate').innerText = avgRate + '%';
            document.getElementById('cal-streak').innerText = streak + '일';
        };

        const html = `
            <div class="screen calendar-screen" style="padding: 20px;">
                <header class="screen-header" style="display: flex; align-items: center; gap: 16px; margin-bottom: 24px;">
                    <button id="back-btn" class="icon-btn"><i class="fas fa-arrow-left"></i></button>
                    <h1 style="flex: 1; margin:0; font-size:20px;">${member.name} 전체 캘린더</h1>
                </header>

                <div class="card" style="background: var(--card-bg); border-radius: var(--radius); padding: 20px; box-shadow: var(--shadow);">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                        <button id="cal-prev" class="icon-btn"><i class="fas fa-chevron-left"></i></button>
                        <h2 id="cal-month-header" style="margin:0; font-size: 18px;"></h2>
                        <button id="cal-next" class="icon-btn"><i class="fas fa-chevron-right"></i></button>
                    </div>

                    <div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 8px; text-align: center; font-weight: 600; color: var(--text-muted); margin-bottom: 12px; font-size: 14px;">
                        <div>일</div><div>월</div><div>화</div><div>수</div><div>목</div><div>금</div><div>토</div>
                    </div>

                    <div id="cal-grid" style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 8px; text-align: center;">
                        <!-- JS Render -->
                    </div>
                </div>

                <div style="margin-top: 24px; background: var(--card-bg); border-radius: var(--radius); padding: 20px; box-shadow: var(--shadow); display: flex; justify-content: space-around;">
                    <div style="text-align: center;">
                        <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">이번 달 일수</div>
                        <div id="cal-total-days" style="font-size: 20px; font-weight: 700; color: var(--primary);">0일</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">이번 달 달성률</div>
                        <div id="cal-avg-rate" style="font-size: 20px; font-weight: 700; color: var(--primary);">0%</div>
                    </div>
                    <div style="text-align: center;">
                        <div style="color: var(--text-muted); font-size: 12px; margin-bottom: 4px;">연속 스트릭</div>
                        <div id="cal-streak" style="font-size: 20px; font-weight: 700; color: var(--primary);">0일</div>
                    </div>
                </div>
            </div>
        `;
        this.mainContent.innerHTML = html;
        document.getElementById('back-btn').addEventListener('click', () => this.navigate('home'));

        document.getElementById('cal-prev').addEventListener('click', () => {
            currentMonth--;
            if(currentMonth < 1) { currentMonth = 12; currentYear--; }
            renderCalendarGrid();
        });
        document.getElementById('cal-next').addEventListener('click', () => {
            currentMonth++;
            if(currentMonth > 12) { currentMonth = 1; currentYear++; }
            renderCalendarGrid();
        });

        renderCalendarGrid();
    },

    renderHistoryScreen: function(memberId, dateStr) {
        const member = DataStore.getMembers().find(m => m.id === memberId);
        if(!member) return;

        const dObj = new Date(dateStr);
        const headerDate = isNaN(dObj) ? dateStr : dObj.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });

        const records = DataStore.getRecords(memberId, dateStr);
        const routines = DataStore.getRoutines(memberId);
        const lesson = DataStore.getLessonNote(memberId, dateStr);
        
        const rate = records.length > 0 ? Math.round((records.filter(r=>r.checked).length / records.length) * 100) : 0;

        const contentHtml = records.length === 0 
            ? `<div style="text-align:center; padding: 40px; color: var(--text-muted);">해당 날짜의 운동 기록이 없습니다.</div>`
            : records.map(record => {
                const routine = routines.find(r => r.id === record.routineId) || { name: '삭제된 루틴', sets:0, reps:0, weight:0 };
                return Components.renderWorkoutItem(routine, record);
            }).join('');

        const html = `
            <div class="screen history-screen" style="padding: 20px;">
                <header class="screen-header" style="display: flex; align-items: center; gap: 16px; margin-bottom: 24px;">
                    <button id="back-btn" class="icon-btn"><i class="fas fa-arrow-left"></i></button>
                    <h1 style="flex: 1; margin:0; font-size:20px;">${headerDate}</h1>
                    <span style="background:var(--primary); color:white; padding:4px 8px; border-radius:12px; font-size:14px; font-weight:700;">달성률 ${rate}%</span>
                </header>

                <div id="history-list" class="workout-list">
                    ${contentHtml}
                </div>

                <div style="margin-top: 24px;">
                    <label style="font-weight: 600; display: block; margin-bottom: 8px;">트레이너 코멘트</label>
                    <textarea id="history-comment" disabled style="width: 100%; height: 100px; padding: 12px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main); resize: none;">${lesson?lesson.comment:''}</textarea>
                </div>
                
                <div style="margin-top: 20px;">
                    <button id="btn-edit-mode" class="btn w-100" style="background: var(--bg-color); color: var(--text-main); border: 1px solid var(--border-color); padding: 16px; font-size: 16px;" ${records.length===0?'disabled':''}>수정하기</button>
                    <button id="btn-save-edit" class="btn btn-primary w-100 hidden" style="padding: 16px; font-size: 16px; display:none;">저장</button>
                </div>
            </div>
        `;
        this.mainContent.innerHTML = html;
        document.getElementById('back-btn').addEventListener('click', () => this.navigate('calendar', {memberId}));
        
        if (records.length > 0) {
            const listEl = document.getElementById('history-list');
            listEl.querySelectorAll('input').forEach(el => el.disabled = true);
            
            document.getElementById('btn-edit-mode').addEventListener('click', (e) => {
                e.target.style.display = 'none';
                document.getElementById('btn-save-edit').style.display = 'block';
                document.getElementById('history-comment').disabled = false;
                listEl.querySelectorAll('input').forEach(el => el.disabled = false);
            });

            document.getElementById('btn-save-edit').addEventListener('click', () => {
                listEl.querySelectorAll('.workout-item-card').forEach(card => {
                    const routineId = card.dataset.routineId;
                    const rcd = records.find(r => r.routineId === routineId);
                    if (rcd) {
                        const checked = card.querySelector('.workout-checkbox').checked;
                        const completedSets = card.querySelector('.workout-sets-input').value;
                        const memo = card.querySelector('.workout-memo-input').value;
                        DataStore.updateRecord(rcd.id, { checked, completedSets, memo });
                    }
                });
                DataStore.saveLessonNote(memberId, dateStr, document.getElementById('history-comment').value);
                this.navigate('history', { memberId, date: dateStr }); // reload
            });
        }
    },

    renderRoutineScreen: function(memberId) {
        const member = DataStore.getMembers().find(m => m.id === memberId);
        if(!member) return;

        const renderRoutines = () => {
            const routines = DataStore.getRoutines(memberId);
            if(routines.length === 0) return `<div style="text-align:center; padding: 40px; color: var(--text-muted);">등록된 루틴이 없습니다.</div>`;
            
            // Group by category
            const grouped = {};
            routines.forEach(r => {
                if(!grouped[r.category]) grouped[r.category] = [];
                grouped[r.category].push(r);
            });

            const dayNames = ['월','화','수','목','금','토','일'];

            let html = '';
            for(const [cat, items] of Object.entries(grouped)) {
                html += `<h3 style="margin-top:20px; margin-bottom:12px; font-size:16px;">${cat}</h3>`;
                items.forEach(r => {
                    const daysStr = (r.days && r.days.length > 0) ? r.days.map(d => dayNames[parseInt(d)-1]).join(', ') : '매일';
                    html += `
                        <div class="card" style="background: var(--card-bg); border-radius: var(--radius); padding: 16px; border: 1px solid var(--border-color); margin-bottom: 12px; display: flex; align-items: center;">
                            <div style="flex: 1;">
                                <div style="font-weight: 700; font-size: 16px; margin-bottom: 4px;">${r.name}</div>
                                <div style="color: var(--text-muted); font-size: 13px; margin-bottom: 4px;">${r.sets}세트 × ${r.reps}회 × ${r.weight}kg</div>
                                <div style="font-size: 11px; background: rgba(76, 175, 80, 0.1); color: var(--primary); display: inline-block; padding: 2px 6px; border-radius: 4px;">${daysStr}</div>
                            </div>
                            <div style="display: flex; gap: 8px;">
                                <button class="icon-btn edit-routine" data-id="${r.id}" style="color: var(--primary);"><i class="fas fa-edit"></i></button>
                                <button class="icon-btn delete-routine" data-id="${r.id}" style="color: var(--danger);"><i class="fas fa-trash"></i></button>
                            </div>
                        </div>
                    `;
                });
            }
            return html;
        };

        const html = `
            <div class="screen routine-screen" style="padding: 20px;">
                <header class="screen-header" style="display: flex; align-items: center; gap: 16px; margin-bottom: 24px;">
                    <button id="back-btn" class="icon-btn"><i class="fas fa-arrow-left"></i></button>
                    <h1 style="flex: 1; margin:0; font-size:20px;">${member.name} 루틴 관리</h1>
                </header>

                <div id="routine-list" style="margin-bottom: 24px;">
                    ${renderRoutines()}
                </div>

                <button id="btn-add-routine" class="btn btn-primary w-100"><i class="fas fa-plus"></i> 운동 추가</button>
            </div>
        `;
        this.mainContent.innerHTML = html;
        document.getElementById('back-btn').addEventListener('click', () => this.navigate('profile', {memberId}));

        document.getElementById('btn-add-routine').addEventListener('click', () => {
            this.modalContainer.innerHTML = Components.renderRoutineModal();
            this.modalContainer.classList.remove('hidden');
            this.bindRoutineModal(memberId, null);
        });

        document.querySelectorAll('.edit-routine').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.dataset.id;
                const r = DataStore.getRoutines(memberId).find(x => x.id === id);
                this.modalContainer.innerHTML = Components.renderRoutineModal(r);
                this.modalContainer.classList.remove('hidden');
                this.bindRoutineModal(memberId, id);
            });
        });

        document.querySelectorAll('.delete-routine').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if(confirm('이 루틴을 삭제하시겠습니까?')) {
                    DataStore.deleteRoutine(e.currentTarget.dataset.id);
                    this.navigate('routine', { memberId });
                }
            });
        });
    },

    bindRoutineModal: function(memberId, routineId) {
        document.querySelector('.btn-cancel').addEventListener('click', () => this.modalContainer.classList.add('hidden'));
        document.getElementById('btn-save-routine').addEventListener('click', () => {
            const data = {
                memberId: memberId,
                name: document.getElementById('routine-name').value,
                category: document.getElementById('routine-category').value,
                sets: parseInt(document.getElementById('routine-sets').value) || 0,
                reps: parseInt(document.getElementById('routine-reps').value) || 0,
                weight: parseFloat(document.getElementById('routine-weight').value) || 0,
                days: Array.from(document.querySelectorAll('input[name="routine-days"]:checked')).map(cb => cb.value),
                memo: document.getElementById('routine-memo').value
            };
            
            if (routineId) {
                DataStore.updateRoutine(routineId, data);
            } else {
                DataStore.addRoutine(data);
            }
            this.modalContainer.classList.add('hidden');
            this.navigate('routine', { memberId });
        });
    },

    renderLoginScreen: function() {
        const members = DataStore.getMembers();
        const html = `
            <div class="screen login-screen" style="display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; padding: 20px; background: var(--bg-color);">
                <div style="text-align: center; margin-bottom: 40px;">
                    <i class="fas fa-dumbbell" style="font-size: 48px; color: var(--primary); margin-bottom: 16px;"></i>
                    <h1 style="color: var(--primary); font-size: 32px; font-weight: 800; margin: 0;">FitManager Pro</h1>
                    <div style="color: var(--text-muted); margin-top: 8px;">트레이너용 회원 관리 솔루션</div>
                </div>

                <div class="card" style="background: var(--card-bg); border-radius: var(--radius); padding: 30px; box-shadow: var(--shadow); width: 100%; max-width: 400px; text-align: center;">
                    <button id="btn-admin-login" class="btn btn-primary w-100" style="padding: 16px; font-size: 16px; margin-bottom: 24px;">트레이너 / 원장으로 시작</button>
                    
                    <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 24px; color: var(--text-muted); font-size: 14px;">
                        <span style="flex:1; height: 1px; background: var(--border-color);"></span>
                        <span style="padding: 0 10px;">또는</span>
                        <span style="flex:1; height: 1px; background: var(--border-color);"></span>
                    </div>

                    <div style="text-align: left;">
                        <div style="margin-bottom: 16px;">
                            <label style="display: block; margin-bottom: 8px; font-weight: 600;">회원 이름</label>
                            <input type="text" id="login-member-name" placeholder="이름을 직접 입력하세요" style="width: 100%; padding: 12px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main);">
                        </div>
                        <div style="margin-bottom: 24px;">
                            <label style="display: block; margin-bottom: 8px; font-weight: 600;">비밀번호</label>
                            <input type="password" id="login-member-pw" placeholder="비밀번호 입력" style="width: 100%; padding: 12px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main);">
                        </div>
                        <button id="btn-member-login" class="btn w-100" style="background: var(--dark-navy); color: white; padding: 16px; font-size: 16px;">회원으로 로그인</button>
                    </div>
                </div>
            </div>
        `;
        this.mainContent.innerHTML = html;
        this.sidebar.classList.add('hidden'); 

        document.getElementById('btn-admin-login').addEventListener('click', () => {
            const pin = prompt('트레이너/원장 PIN을 입력하세요 (4자리 숫자):');
            if (pin === null) return;
            if (DataStore.verifyAdminPin(pin)) {
                DataStore.setCurrentUser('admin');
                this.sidebar.classList.remove('hidden');
                this.navigate('home');
            } else {
                alert('잘못된 PIN입니다.');
            }
        });

        document.getElementById('btn-member-login').addEventListener('click', () => {
            const nameInput = document.getElementById('login-member-name').value.trim();
            const pw = document.getElementById('login-member-pw').value;
            
            if (!nameInput) {
                alert('이름을 입력해주세요.');
                return;
            }
            
            const matchedMembers = members.filter(m => m.name === nameInput);
            
            if (matchedMembers.length === 0) {
                alert('등록되지 않은 회원입니다.');
                return;
            } else if (matchedMembers.length > 1) {
                alert('동명이인이 존재합니다. 트레이너에게 문의해주세요.');
                return;
            }
            
            const memberId = matchedMembers[0].id;
            const userState = DataStore.getData().users.find(u => u.memberId === memberId);
            const isFirstLogin = !userState || userState.password === '0000' || userState.password === '';
            
            if (isFirstLogin) {
                alert('최초 로그인입니다. 사용할 비밀번호를 설정해주세요.');
                const newPw = prompt('새 비밀번호를 입력해주세요:');
                if (newPw) {
                    DataStore.setMemberPassword(memberId, newPw);
                    DataStore.setCurrentUser('member', memberId);
                    this.navigate('memberHome', { memberId });
                }
                return;
            }

            if (DataStore.verifyMemberPassword(memberId, pw)) {
                DataStore.setCurrentUser('member', memberId);
                this.navigate('memberHome', { memberId });
            } else {
                alert('비밀번호가 틀렸습니다.');
            }
        });
    },

    renderMemberHomeScreen: function(memberId) {
        const member = DataStore.getMembers().find(m => m.id === memberId);
        if(!member) return;

        const measurements = DataStore.getMemberMeasurements(memberId);
        let latest = measurements[measurements.length - 1] || { weight: '-', muscle: '-', fat: '-' };
        let bmi = (latest.weight !== '-' && member.height) ? (latest.weight / ((member.height/100)*(member.height/100))).toFixed(1) : '-';

        const currentYear = new Date().getFullYear();
        const currentMonth = new Date().getMonth() + 1;
        const firstDay = new Date(currentYear, currentMonth - 1, 1).getDay();
        const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
        const workoutDates = DataStore.getWorkoutDates(memberId).filter(d => d.date.startsWith(`${currentYear}-${String(currentMonth).padStart(2,'0')}`));
        
        let calHtml = '';
        for(let i = 0; i < firstDay; i++) calHtml += `<div></div>`;
        for(let d = 1; d <= daysInMonth; d++) {
            const curDateStr = `${currentYear}-${String(currentMonth).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
            const info = workoutDates.find(w => w.date === curDateStr);
            calHtml += Components.renderCalendarDay(d, curDateStr, info);
        }

        const totalDays = workoutDates.length;
        const avgRate = totalDays > 0 ? Math.round(workoutDates.reduce((sum, d) => sum + d.achieveRate, 0) / totalDays) : 0;

        const todayDateStr = new Date().toISOString().split('T')[0];
        const todayMeals = DataStore.getMeals(memberId, todayDateStr);
        let totalKcal = 0;
        todayMeals.forEach(m => totalKcal += m.totalCalories || 0);

        const html = `
            <div class="screen member-home-screen" style="padding: 20px;">
                <header style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px;">
                    <div>
                        <h1 style="margin: 0; color: var(--primary); font-size: 24px;">안녕하세요, ${member.name}님! 👋</h1>
                        <div style="color: var(--text-muted); margin-top: 4px;">오늘도 파이팅!</div>
                    </div>
                    <button id="btn-member-logout" class="btn" style="background: var(--bg-color); color: var(--text-main); border: 1px solid var(--border-color); padding: 8px 16px; font-size: 14px;">로그아웃</button>
                </header>

                <div class="card" style="background: var(--card-bg); border-radius: var(--radius); padding: 20px; box-shadow: var(--shadow); margin-bottom: 20px;">
                    <h3 style="margin-top:0; margin-bottom: 16px;">📊 나의 현재 신체 정보</h3>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; background: var(--bg-color); padding: 16px; border-radius: 12px;">
                        <div><div style="font-size: 12px; color: var(--text-muted);">체중</div><div style="font-weight: 700;">${latest.weight} kg</div></div>
                        <div><div style="font-size: 12px; color: var(--text-muted);">골격근량</div><div style="font-weight: 700;">${latest.muscle} kg</div></div>
                        <div><div style="font-size: 12px; color: var(--text-muted);">체지방률</div><div style="font-weight: 700;">${latest.fat} %</div></div>
                        <div><div style="font-size: 12px; color: var(--text-muted);">BMI</div><div style="font-weight: 700;">${bmi}</div></div>
                    </div>
                </div>

                <div class="card" style="background: var(--card-bg); border-radius: var(--radius); padding: 20px; box-shadow: var(--shadow); margin-bottom: 20px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                        <h3 style="margin:0;">📈 신체 변화 이력</h3>
                        <select id="member-chart-type" style="padding: 6px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main);">
                            <option value="weight">체중</option>
                            <option value="muscle">골격근량</option>
                            <option value="fat">체지방률</option>
                        </select>
                    </div>
                    <div style="display: flex; gap: 8px; margin-bottom: 16px;">
                        <button class="btn btn-member-filter" data-period="1" style="flex:1; padding: 6px; font-size: 13px;">1개월</button>
                        <button class="btn btn-member-filter" data-period="3" style="flex:1; padding: 6px; font-size: 13px;">3개월</button>
                        <button class="btn btn-member-filter" data-period="6" style="flex:1; padding: 6px; font-size: 13px;">6개월</button>
                        <button class="btn btn-member-filter active" data-period="all" style="flex:1; padding: 6px; font-size: 13px; background: var(--primary); color: white;">전체</button>
                    </div>
                    <div style="height: 250px; position: relative;">
                        <canvas id="member-profile-chart"></canvas>
                    </div>
                </div>

                <div class="card" style="background: var(--card-bg); border-radius: var(--radius); padding: 20px; box-shadow: var(--shadow); margin-bottom: 20px;">
                    <h3 style="margin-top:0; margin-bottom: 16px;">📅 이번 달 운동 현황 (날짜 상자 클릭해 확인하세요)</h3>
                    <div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; text-align: center; font-size: 12px; color: var(--text-muted); margin-bottom: 8px;">
                        <div>일</div><div>월</div><div>화</div><div>수</div><div>목</div><div>금</div><div>토</div>
                    </div>
                    <div id="member-cal-grid" style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; text-align: center; cursor: pointer;">
                        ${calHtml}
                    </div>
                    <div style="margin-top: 16px; text-align: center; color: var(--primary); font-weight: 700;">
                        총 운동일: ${totalDays}일 / 달성률: ${avgRate}%
                    </div>
                </div>

                <div class="card" style="background: var(--card-bg); border-radius: var(--radius); padding: 20px; box-shadow: var(--shadow); margin-bottom: 24px;">
                    <h3 style="margin-top:0; margin-bottom: 16px;">📸 오늘의 바디 포토 일지 작성</h3>
                    <div style="display: flex; gap: 8px; margin-bottom: 12px;">
                        <button type="button" class="btn w-100" id="btn-member-cam" style="background: var(--bg-color); color: var(--text-main); border: 1px solid var(--border-color);"><i class="fas fa-camera"></i> 촬영</button>
                        <button type="button" class="btn w-100" id="btn-member-gal" style="background: var(--bg-color); color: var(--text-main); border: 1px solid var(--border-color);"><i class="far fa-images"></i> 갤러리</button>
                    </div>
                    <input type="file" id="member-cam-in" accept="image/*" capture="environment" style="display: none;">
                    <input type="file" id="member-gal-in" accept="image/*" style="display: none;">
                    
                    <div id="member-photo-preview" style="display: none; width: 100%; border-radius: 8px; overflow: hidden; margin-bottom: 12px; border: 1px solid var(--border-color);">
                        <img src="" style="width: 100%; max-height: 200px; object-fit: contain; display: block;">
                    </div>
                    <input type="hidden" id="member-photo-b64" value="">
                    
                    <textarea id="member-photo-memo" placeholder="오늘 어떤 운동을 하셨나요? 자유롭게 메모를 남겨보세요!" style="width: 100%; height: 60px; padding: 10px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main); resize: none; margin-bottom: 12px;"></textarea>
                    
                    <button id="btn-save-member-photo" class="btn btn-primary w-100">포토 일지 저장</button>
                </div>

                ${Components.renderBodyPhotoSection(DataStore.getBodyPhotos(memberId))}

                <div class="card" style="background: var(--card-bg); border-radius: var(--radius); padding: 20px; box-shadow: var(--shadow); margin-bottom: 20px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                        <h3 style="margin:0;">🍽️ 오늘 식단 기록</h3>
                        <span style="font-weight: 700; color: var(--primary);">${totalKcal} kcal</span>
                    </div>
                    <button id="btn-member-diet" class="btn w-100" style="background: var(--bg-color); color: var(--primary); border: 1px solid var(--primary);">식단 관리 페이지로 이동</button>
                </div>
            </div>
        `;
        this.mainContent.innerHTML = html;
        this.sidebar.classList.add('hidden'); 
        
        document.getElementById('btn-member-logout').addEventListener('click', () => {
            DataStore.clearCurrentUser();
            this.navigate('login');
        });
        document.getElementById('btn-member-diet').addEventListener('click', () => {
            this.navigate('diet', { memberId, date: todayDateStr });
        });
        
        // Members Chart binding
        const renderMemChartData = (period, type) => {
            let filtered = [...measurements];
            if (period !== 'all') {
                const cutoff = new Date();
                cutoff.setMonth(cutoff.getMonth() - parseInt(period));
                filtered = filtered.filter(m => new Date(m.date) >= cutoff);
            }
            if(filtered.length > 0) {
                ChartManager.renderChart('member-profile-chart', type, filtered);
            }
        };

        if(measurements.length > 0) {
            let curType = 'weight';
            let curPeriod = 'all';
            renderMemChartData(curPeriod, curType);
            
            document.getElementById('member-chart-type').addEventListener('change', (e) => {
                curType = e.target.value;
                renderMemChartData(curPeriod, curType);
            });

            document.querySelectorAll('.btn-member-filter').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    document.querySelectorAll('.btn-member-filter').forEach(b => {
                        b.style.background = ''; b.style.color = ''; b.classList.remove('active');
                    });
                    e.target.style.background = 'var(--primary)';
                    e.target.style.color = 'white';
                    e.target.classList.add('active');
                    curPeriod = e.target.dataset.period;
                    renderMemChartData(curPeriod, curType);
                });
            });
        }
        
        // Interactive Calendar binding
        document.querySelectorAll('#member-cal-grid .calendar-day').forEach(cell => {
            cell.addEventListener('click', (e) => {
                const clickDateStr = e.currentTarget.dataset.date;
                if(clickDateStr) this.navigate('history', { memberId, date: clickDateStr });
            });
        });
        
        // Body Photo binding
        const bCam = document.getElementById('btn-member-cam');
        const bGal = document.getElementById('btn-member-gal');
        const bCamIn = document.getElementById('member-cam-in');
        const bGalIn = document.getElementById('member-gal-in');
        const bPrev = document.getElementById('member-photo-preview');
        const bB64 = document.getElementById('member-photo-b64');

        const readBodyImgMem = (file) => {
            if(!file) return;
            compressImage(file, 800, 0.7, (b64) => {
                bB64.value = b64;
                bPrev.querySelector('img').src = b64;
                bPrev.style.display = 'block';
            });
        };
        bCam?.addEventListener('click', () => bCamIn.click());
        bGal?.addEventListener('click', () => bGalIn.click());
        bCamIn?.addEventListener('change', e => readBodyImgMem(e.target.files[0]));
        bGalIn?.addEventListener('change', e => readBodyImgMem(e.target.files[0]));

        document.getElementById('btn-save-member-photo').addEventListener('click', () => {
            const b64Val = bB64.value;
            if (!b64Val) {
                alert('사진을 먼저 선택하거나 촬영해주세요.');
                return;
            }
            const bMemo = document.getElementById('member-photo-memo').value;
            DataStore.addBodyPhoto(memberId, todayDateStr, b64Val, bMemo);
            alert('포토 일지가 성공적으로 저장되었습니다!');
            this.navigate('memberHome', { memberId }); // reload screen
        });
        
        this.bindBodyPhotoGallery(memberId);
    },

    renderDietScreen: function(memberId, dateStr) {
        const member = DataStore.getMembers().find(m => m.id === memberId);
        if(!member) return;

        const dObj = new Date(dateStr);
        const headerDate = isNaN(dObj) ? dateStr : dObj.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });

        const meals = DataStore.getMeals(memberId, dateStr);
        let totalVal = 0;
        meals.forEach(m => totalVal += m.totalCalories || 0);
        const targetKcal = 2000;
        const rate = Math.min((totalVal / targetKcal) * 100, 100);

        let currentTab = 'breakfast';
        
        const renderTabContent = (tab) => {
            const filtered = meals.filter(m => m.mealType === tab);
            const container = document.getElementById('diet-tab-content');
            if(filtered.length === 0) {
                container.innerHTML = '<div style="text-align:center; padding: 40px; color: var(--text-muted); background: var(--bg-color); border-radius: 8px;">해당 끼니에 기록된 식단이 없습니다.</div>';
            } else {
                container.innerHTML = filtered.map(m => Components.renderMealCard(m)).join('');
                
                // bind edits/deletes
                container.querySelectorAll('.btn-edit-meal').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        const mId = e.currentTarget.dataset.id;
                        const existing = meals.find(x => x.id === mId);
                        this.modalContainer.innerHTML = Components.renderMealModal(existing);
                        this.modalContainer.classList.remove('hidden');
                        this.bindMealModal(memberId, dateStr, mId, existing);
                    });
                });

                container.querySelectorAll('.btn-delete-meal').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        if(confirm('이 식단을 삭제하시겠습니까?')) {
                            DataStore.deleteMeal(e.currentTarget.dataset.id);
                            this.navigate('diet', { memberId, date: dateStr });
                        }
                    });
                });
            }
        };

        const html = `
            <div class="screen diet-screen" style="padding: 20px;">
                <header class="screen-header" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px;">
                    <div style="display: flex; align-items: center; gap: 16px;">
                        <button id="back-btn" class="icon-btn"><i class="fas fa-arrow-left"></i></button>
                        <h1 style="margin: 0;">${member.name} 식단 관리</h1>
                    </div>
                </header>

                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; background: var(--card-bg); padding: 12px 20px; border-radius: 30px; border: 1px solid var(--border-color);">
                    <button class="icon-btn" id="btn-diet-prev" style="color: var(--primary);"><i class="fas fa-chevron-left"></i></button>
                    <span style="font-weight: 700;">${headerDate}</span>
                    <button class="icon-btn" id="btn-diet-next" style="color: var(--primary);"><i class="fas fa-chevron-right"></i></button>
                </div>

                <div class="card" style="background: var(--card-bg); border-radius: var(--radius); padding: 20px; box-shadow: var(--shadow); margin-bottom: 24px;">
                    <h3 style="margin-top:0; margin-bottom: 12px; display: flex; justify-content: space-between;">
                        <span>오늘 총 칼로리</span>
                        <span><span style="color:var(--primary); font-size:20px;">${totalVal}</span> / ${targetKcal} kcal</span>
                    </h3>
                    <div style="width: 100%; height: 12px; background: var(--bg-color); border-radius: 6px; overflow: hidden;">
                        <div id="diet-rate-fill" style="width: ${rate}%; height: 100%; background: var(--primary); transition: width 0.3s ease;"></div>
                    </div>
                </div>

                <div style="display: flex; gap: 8px; margin-bottom: 16px; overflow-x: auto; padding-bottom: 8px;" id="diet-tabs">
                    ${['breakfast', 'lunch', 'dinner', 'snack'].map(type => {
                        const labels = { 'breakfast': '🌅 아침', 'lunch': '☀️ 점심', 'dinner': '🌙 저녁', 'snack': '🍎 간식' };
                        const active = type === 'breakfast';
                        const bg = active ? 'var(--primary)' : 'var(--bg-color)';
                        const color = active ? 'white' : 'var(--text-main)';
                        const border = active ? 'transparent' : 'var(--border-color)';
                        return `<button class="btn btn-diet-tab" data-type="${type}" style="flex:1; padding: 10px 0; background: ${bg}; color: ${color}; border: 1px solid ${border}; font-size: 14px; min-width: 60px;">${labels[type]}</button>`;
                    }).join('')}
                </div>

                <div id="diet-tab-content" style="margin-bottom: 24px;"></div>

                <button id="btn-add-meal" class="btn btn-primary w-100"><i class="fas fa-plus"></i> 식단 추가</button>
            </div>
        `;
        this.mainContent.innerHTML = html;

        document.getElementById('back-btn').addEventListener('click', () => {
            const role = DataStore.getCurrentUser()?.role;
            if (role === 'member') this.navigate('memberHome', { memberId });
            else this.navigate('profile', { memberId });
        });

        document.getElementById('btn-diet-prev').addEventListener('click', () => {
            let nd = new Date(dateStr); nd.setDate(nd.getDate() - 1);
            this.navigate('diet', { memberId, date: nd.toISOString().split('T')[0] });
        });
        document.getElementById('btn-diet-next').addEventListener('click', () => {
            let nd = new Date(dateStr); nd.setDate(nd.getDate() + 1);
            this.navigate('diet', { memberId, date: nd.toISOString().split('T')[0] });
        });

        document.querySelectorAll('.btn-diet-tab').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.btn-diet-tab').forEach(b => {
                    b.style.background = 'var(--bg-color)'; b.style.color = 'var(--text-main)'; b.style.borderColor = 'var(--border-color)';
                });
                const t = e.currentTarget;
                t.style.background = 'var(--primary)'; t.style.color = 'white'; t.style.borderColor = 'transparent';
                currentTab = t.dataset.type;
                renderTabContent(currentTab);
            });
        });

        renderTabContent(currentTab);

        document.getElementById('btn-add-meal').addEventListener('click', () => {
            const initial = { mealType: currentTab, photoBase64: '', foods: [{name:'', kcal:0}], memo: '', totalCalories: 0 };
            this.modalContainer.innerHTML = Components.renderMealModal(initial);
            this.modalContainer.classList.remove('hidden');
            this.bindMealModal(memberId, dateStr, null, initial);
        });
    },

    bindMealModal: function(memberId, dateStr, mealId, initMeal) {
        let currentType = initMeal.mealType;
        let foods = [...(initMeal.foods || [])];
        if(foods.length === 0) foods = [{name:'', kcal:0}];

        const cType = document.getElementById('meal-selected-type');
        document.querySelectorAll('.btn-meal-type').forEach(btn => {
            btn.addEventListener('click', e => {
                document.querySelectorAll('.btn-meal-type').forEach(b => {
                    b.style.background = 'var(--bg-color)'; b.style.color = 'var(--text-main)'; b.style.borderColor = 'var(--border-color)';
                });
                const t = e.currentTarget;
                t.style.background = 'var(--primary)'; t.style.color = 'white'; t.style.borderColor = 'transparent';
                currentType = t.dataset.type;
                cType.value = currentType;
            });
        });

        const camBtn = document.getElementById('btn-camera');
        const galBtn = document.getElementById('btn-gallery');
        const camIn = document.getElementById('meal-camera-input');
        const galIn = document.getElementById('meal-gallery-input');
        const preview = document.getElementById('meal-photo-preview');
        const b64In = document.getElementById('meal-photo-b64');

        const readImg = (file) => {
            if(!file) return;
            compressImage(file, 800, 0.7, (b64) => {
                b64In.value = b64;
                preview.innerHTML = `<img src="${b64}" style="width: 100%; height: 100%; object-fit: cover;">`;
            });
        };
        preview.addEventListener('click', () => galIn.click());
        camBtn.addEventListener('click', () => camIn.click());
        galBtn.addEventListener('click', () => galIn.click());
        camIn.addEventListener('change', e => readImg(e.target.files[0]));
        galIn.addEventListener('change', e => readImg(e.target.files[0]));

        const fc = document.getElementById('meal-foods-container');
        const tCal = document.getElementById('meal-total-cal');

        const renderFoods = () => {
            fc.innerHTML = foods.map((f, i) => `
                <div style="display: flex; gap: 8px; align-items: center;" data-index="${i}">
                    <input type="text" class="food-name" value="${f.name}" placeholder="음식명" style="flex: 2; padding: 10px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main); font-size: 14px;">
                    <input type="number" class="food-kcal" value="${f.kcal}" placeholder="kcal" style="flex: 1; padding: 10px; border-radius: 6px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main); font-size: 14px; text-align: right;">
                    <button type="button" class="btn btn-remove-food" data-index="${i}" style="background: transparent; color: var(--danger); padding: 8px; font-size: 16px; border: none;"><i class="fas fa-times"></i></button>
                </div>
            `).join('');

            updateSum();

            fc.querySelectorAll('.food-name').forEach((el, i) => {
                el.addEventListener('input', e => foods[i].name = e.target.value);
            });
            fc.querySelectorAll('.food-kcal').forEach((el, i) => {
                el.addEventListener('input', e => {
                    foods[i].kcal = parseFloat(e.target.value) || 0;
                    updateSum();
                });
            });
            fc.querySelectorAll('.btn-remove-food').forEach(btn => {
                btn.addEventListener('click', e => {
                    const idx = parseInt(e.currentTarget.dataset.index);
                    foods.splice(idx, 1);
                    renderFoods();
                });
            });
        };

        const updateSum = () => {
            const sum = foods.reduce((acc, curr) => acc + (parseFloat(curr.kcal)||0), 0);
            tCal.value = Math.round(sum);
        };

        document.getElementById('btn-add-food-row').addEventListener('click', () => {
            foods.push({ name: '', kcal: 0 });
            renderFoods();
        });

        renderFoods();

        document.querySelector('.btn-cancel').addEventListener('click', () => this.modalContainer.classList.add('hidden'));
        document.getElementById('btn-save-meal').addEventListener('click', () => {
            const cleanFoods = foods.filter(f => f.name.trim() !== '' || f.kcal > 0);
            const data = {
                memberId,
                date: dateStr,
                mealType: cType.value,
                photoBase64: b64In.value,
                foods: cleanFoods,
                totalCalories: parseFloat(tCal.value) || 0,
                memo: document.getElementById('meal-memo').value
            };

            if (mealId) {
                DataStore.updateMeal(mealId, data);
            } else {
                DataStore.addMeal(data);
            }
            this.modalContainer.classList.add('hidden');
            this.navigate('diet', { memberId, date: dateStr });
        });
    },

    bindBodyPhotoGallery: function(memberId) {
        document.querySelectorAll('.body-photo-thumb').forEach(el => {
            el.addEventListener('click', e => {
                const id = e.currentTarget.dataset.id;
                const photo = DataStore.getBodyPhotos(memberId).find(p => p.id === id);
                if (photo) {
                    this.modalContainer.innerHTML = Components.renderBodyPhotoModal(photo);
                    this.modalContainer.classList.remove('hidden');
                    
                    document.querySelector('.btn-close-photo').addEventListener('click', () => {
                        this.modalContainer.classList.add('hidden');
                    });
                    
                    document.querySelector('.btn-delete-photo').addEventListener('click', () => {
                        if(confirm('사진을 삭제하시겠습니까?')) {
                            DataStore.deleteBodyPhoto(id);
                            this.modalContainer.classList.add('hidden');
                            this.navigate(this.currentScreen, { memberId }); // reload current screen
                        }
                    });
                }
            });
        });
    },

    exportDataToCSV: function() {
        const data = DataStore.getData();
        const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
            + "ID,이름,성별,키,목표\n"
            + data.members.map(e => `${e.id},${e.name},${e.gender},${e.height},"${(e.target||[]).join(', ')}"`).join("\n");
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "fitmanager_backup.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
};

window.addEventListener('DOMContentLoaded', () => {
    App.init();
});
