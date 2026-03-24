// UI Components Generator

const Components = {
    getAvatarColor: function(gender) {
        return gender === 'female' ? 'var(--female-color)' : 'var(--male-color)';
    },

    getInitials: function(name) {
        return name ? name.substring(0, 1) : '?';
    },

    renderMemberList: function(members, isSidebar = false) {
        if (!members || members.length === 0) {
            return '<div style="padding: 20px; text-align: center; color: var(--text-muted);">등록된 회원이 없습니다.</div>';
        }

        return members.map(m => `
            <div class="member-list-item" data-id="${m.id}" style="display: flex; align-items: center; padding: 12px; margin-bottom: 8px; border-radius: var(--radius); cursor: pointer; transition: background 0.2s;">
                <div class="avatar" style="width: 40px; height: 40px; border-radius: 50%; background-color: ${this.getAvatarColor(m.gender)}; color: white; display: flex; align-items: center; justify-content: center; font-weight: bold; margin-right: 12px;">
                    ${this.getInitials(m.name)}
                </div>
                <div style="flex: 1;">
                    <div style="font-weight: 600; font-size: 16px;">${m.name}</div>
                    <div style="font-size: 12px; color: var(--text-muted);">${m.target? m.target.join(', ') : ''}</div>
                </div>
            </div>
        `).join('');
    },

    renderMemberCards: function(members) {
        if (!members || members.length === 0) {
            return '<div style="padding: 20px; text-align: center; color: var(--text-muted);">등록된 회원이 없습니다. 화면에서 회원을 추가해보세요.</div>';
        }

        return members.map(m => `
            <div class="member-card" data-id="${m.id}" style="background-color: var(--card-bg); border-radius: var(--radius); padding: 16px; box-shadow: var(--shadow); display: flex; align-items: center; gap: 16px; transition: transform 0.2s, box-shadow 0.2s; cursor: pointer; border: 1px solid var(--border-color);">
                <div class="avatar" style="width: 50px; height: 50px; border-radius: 50%; background-color: ${this.getAvatarColor(m.gender)}; color: white; display: flex; align-items: center; justify-content: center; font-size: 20px; font-weight: bold; flex-shrink: 0;">
                    ${this.getInitials(m.name)}
                </div>
                <div class="card-info" style="flex: 1;">
                    <div style="font-weight: 700; font-size: 18px; margin-bottom: 4px;">${m.name}</div>
                    <div style="font-size: 13px; color: var(--primary); margin-bottom: 4px; font-weight: 600;">
                        ${m.target ? m.target.map(t => `<span style="background: rgba(76, 175, 80, 0.1); padding: 2px 6px; border-radius: 4px; margin-right: 4px;">#${t}</span>`).join('') : ''}
                    </div>
                    <div style="font-size: 12px; color: var(--text-muted);">
                        <i class="far fa-calendar-check"></i> 최근 운동: ${m.lastWorkout || '기록 없음'}
                    </div>
                </div>
                <div class="card-actions" style="display: flex; gap: 8px;">
                    <button class="btn btn-primary btn-record" data-id="${m.id}" style="padding: 8px 12px; font-size: 14px;">기록</button>
                    <button class="btn" style="background-color: var(--bg-color); color: var(--text-main); border: 1px solid var(--border-color); padding: 8px 12px; font-size: 14px;">프로필</button>
                </div>
            </div>
        `).join('');
    },

    renderWorkoutItem: function(routine, record) {
        const isChecked = record && record.checked;
        const cardClass = isChecked ? 'workout-item-card checked' : 'workout-item-card';
        const nameStyle = isChecked ? 'font-weight: 700; text-decoration: line-through; color: var(--text-muted);' : 'font-weight: 700;';
        const setDone = record ? record.completedSets : 0;
        const memo = record ? (record.memo || '') : '';

        return `
            <div class="${cardClass}" data-routine-id="${routine.id}" style="background: var(--card-bg); border-radius: var(--radius); padding: 16px; margin-bottom: 12px; border: 1px solid var(--border-color); display: flex; gap: 12px; transition: var(--transition);">
                <div style="display: flex; align-items: center; justify-content: center;">
                    <input type="checkbox" class="workout-checkbox" ${isChecked ? 'checked' : ''} style="width: 24px; height: 24px;">
                </div>
                <div style="flex: 1;">
                    <div style="${nameStyle} font-size: 16px; margin-bottom: 4px;">${routine.name}</div>
                    <div style="color: var(--primary); font-size: 13px; font-weight: 600; margin-bottom: 8px;">목표: ${routine.sets}세트 × ${routine.reps}회 × ${routine.weight}kg</div>
                    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
                        <span style="font-size: 13px; color: var(--text-muted);">완료 세트:</span>
                        <input type="number" class="workout-sets-input" value="${setDone}" min="0" max="${routine.sets}" style="width: 60px; padding: 4px 8px; border-radius: 4px; border: 1px solid var(--border-color); text-align: center;">
                    </div>
                    <input type="text" class="workout-memo-input" placeholder="메모 입력 (선택)" value="${memo}" style="width: 100%; padding: 8px; border-radius: 6px; border: 1px solid var(--border-color); font-size: 13px; background: var(--bg-color); color: var(--text-main);">
                </div>
            </div>
        `;
    },

    renderCalendarDay: function(day, dateStr, workoutInfo) {
        let bgStyle = '';
        let dotHtml = '';
        let numHtml = `<div style="font-weight: 600;">${day}</div>`;
        
        const todayStr = new Date().toISOString().split('T')[0];
        if (dateStr === todayStr) {
            numHtml = `<div style="width: 28px; height: 28px; background: var(--primary); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto; font-weight: 700;">${day}</div>`;
        }
        
        if (workoutInfo) {
            if (workoutInfo.achieveRate >= 100) {
                bgStyle = 'background-color: rgba(76, 175, 80, 0.2);';
            } else if (workoutInfo.achieveRate >= 50) {
                bgStyle = 'background-color: rgba(255, 193, 7, 0.2);';
            }
            if (workoutInfo.achieveRate > 0) {
                dotHtml = `<div style="width: 6px; height: 6px; background-color: var(--primary); border-radius: 50%; margin: 4px auto 0;"></div>`;
            }
        }

        return `<div class="calendar-day" data-date="${dateStr}" style="padding: 12px 0; border-radius: 8px; border: 1px solid var(--border-color); cursor: pointer; text-align: center; ${bgStyle}">
            ${numHtml}
            ${dotHtml}
        </div>`;
    },

    renderMeasurementModal: function() {
        const today = new Date().toISOString().split('T')[0];
        return `
            <div class="modal-content" style="background: var(--card-bg); width: 90%; max-width: 400px; margin: auto; border-radius: var(--radius); padding: 24px; box-shadow: 0 10px 30px rgba(0,0,0,0.2);">
                <h3 style="margin-top: 0; margin-bottom: 20px;">신체 정보 추가</h3>
                <div style="margin-bottom: 16px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 600; font-size: 14px;">측정 날짜</label>
                    <input type="date" id="measure-date" value="${today}" style="width: 100%; padding: 12px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main);">
                </div>
                <div style="margin-bottom: 16px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 600; font-size: 14px;">체중 (kg)</label>
                    <input type="number" id="measure-weight" step="0.1" style="width: 100%; padding: 12px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main);">
                </div>
                <div style="margin-bottom: 16px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 600; font-size: 14px;">골격근량 (kg)</label>
                    <input type="number" id="measure-muscle" step="0.1" style="width: 100%; padding: 12px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main);">
                </div>
                <div style="margin-bottom: 24px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 600; font-size: 14px;">체지방률 (%)</label>
                    <input type="number" id="measure-fat" step="0.1" style="width: 100%; padding: 12px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main);">
                </div>
                <div style="display: flex; gap: 12px;">
                    <button class="btn btn-cancel w-100" style="background: var(--bg-color); color: var(--text-main); border: 1px solid var(--border-color);">취소</button>
                    <button class="btn btn-primary w-100" id="btn-save-measurement">저장</button>
                </div>
            </div>
        `;
    },

    renderRoutineModal: function(existingRoutine = null) {
        const exercises = ['벤치프레스', '인클라인벤치프레스', '딥스', '풀업', '랫풀다운', '시티드로우', '스쿼트', '레그프레스', '런지', '레그컬', '데드리프트', '숄더프레스', '사이드레터럴레이즈', '바이셉스컬', '해머컬', '트라이셉스푸시다운', '스컬크러셔', '플랭크', '크런치', '레그레이즈', '힙쓰러스트', '케이블크로스오버', '체스트플라이', '페이스풀', '리어델트플라이', '트레드밀', '실내자전거', '로잉머신', '버피', '점프로프'];
        
        const isEdit = !!existingRoutine;
        const r = existingRoutine || { name: '', category: '가슴', sets: 3, reps: 10, weight: 0, days: [], memo: '' };
        
        return `
            <div class="modal-content" style="background: var(--card-bg); width: 95%; max-width: 500px; margin: 20px auto; border-radius: var(--radius); padding: 24px; box-shadow: 0 10px 30px rgba(0,0,0,0.2); max-height: 90vh; overflow-y: auto;">
                <h3 style="margin-top: 0; margin-bottom: 20px;">${isEdit ? '운동 수정' : '운동 추가'}</h3>
                
                <div style="margin-bottom: 16px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 600; font-size: 14px;">운동 이름</label>
                    <input type="text" id="routine-name" list="exercise-list" value="${r.name}" style="width: 100%; padding: 12px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main);" placeholder="직접 입력하거나 선택하세요">
                    <datalist id="exercise-list">
                        ${exercises.map(e => `<option value="${e}"></option>`).join('')}
                    </datalist>
                </div>

                <div style="margin-bottom: 16px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 600; font-size: 14px;">카테고리</label>
                    <select id="routine-category" style="width: 100%; padding: 12px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main);">
                        ${['가슴', '등', '어깨', '팔', '하체', '코어', '유산소'].map(c => `<option value="${c}" ${r.category === c ? 'selected' : ''}>${c}</option>`).join('')}
                    </select>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-bottom: 16px;">
                    <div>
                        <label style="display: block; margin-bottom: 8px; font-weight: 600; font-size: 14px;">세트 수</label>
                        <input type="number" id="routine-sets" value="${r.sets}" min="1" style="width: 100%; padding: 12px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main);">
                    </div>
                    <div>
                        <label style="display: block; margin-bottom: 8px; font-weight: 600; font-size: 14px;">반복 횟수</label>
                        <input type="number" id="routine-reps" value="${r.reps}" min="1" style="width: 100%; padding: 12px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main);">
                    </div>
                    <div>
                        <label style="display: block; margin-bottom: 8px; font-weight: 600; font-size: 14px;">무게 (kg)</label>
                        <input type="number" id="routine-weight" value="${r.weight}" min="0" step="0.5" style="width: 100%; padding: 12px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main);">
                    </div>
                </div>

                <div style="margin-bottom: 16px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 600; font-size: 14px;">요일 지정</label>
                    <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                        ${['월','화','수','목','금','토','일'].map((day, i) => `
                            <label style="display: flex; align-items: center; gap: 4px; background: var(--bg-color); padding: 6px 10px; border-radius: 6px; border: 1px solid var(--border-color); cursor: pointer;">
                                <input type="checkbox" name="routine-days" value="${i+1}" ${(r.days || []).includes((i+1).toString()) ? 'checked' : ''}> ${day}
                            </label>
                        `).join('')}
                    </div>
                </div>

                <div style="margin-bottom: 24px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 600; font-size: 14px;">메모 (선택)</label>
                    <input type="text" id="routine-memo" value="${r.memo || ''}" style="width: 100%; padding: 12px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main);">
                </div>

                <div style="display: flex; gap: 12px;">
                    <button class="btn btn-cancel w-100" style="background: var(--bg-color); color: var(--text-main); border: 1px solid var(--border-color);">취소</button>
                    <button class="btn btn-primary w-100" id="btn-save-routine">${isEdit ? '수정' : '저장'}</button>
                </div>
            </div>
        `;
    },

    filterMembers: function(members, query) {
        if (!query || query.trim() === '') return members;
        const q = query.trim().toLowerCase();
        return members.filter(m => m.name.toLowerCase().includes(q));
    },

    renderMealCard: function(meal) {
        const typeIcons = { 'breakfast': '🌅 아침', 'lunch': '☀️ 점심', 'dinner': '🌙 저녁', 'snack': '🍎 간식' };
        
        return `
            <div class="meal-card" style="background: var(--card-bg); border-radius: var(--radius); padding: 16px; margin-bottom: 12px; border: 1px solid var(--border-color); box-shadow: var(--shadow); position: relative;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                    <span style="font-weight: 700; color: var(--primary); font-size: 14px; background: rgba(76, 175, 80, 0.1); padding: 4px 10px; border-radius: 12px;">${typeIcons[meal.mealType] || '식사'}</span>
                    <div style="display: flex; gap: 8px;">
                        <button class="icon-btn btn-edit-meal" data-id="${meal.id}" style="color: var(--primary); font-size: 14px;"><i class="fas fa-edit"></i></button>
                        <button class="icon-btn btn-delete-meal" data-id="${meal.id}" style="color: var(--danger); font-size: 14px;"><i class="fas fa-trash"></i></button>
                    </div>
                </div>
                ${meal.photoBase64 ? `<div style="width: 100%; height: 160px; border-radius: 8px; overflow: hidden; margin-bottom: 12px;"><img src="${meal.photoBase64}" style="width: 100%; height: 100%; object-fit: cover;"></div>` : ''}
                <div style="margin-bottom: 12px;">
                    <div style="font-weight: 600; font-size: 14px; margin-bottom: 4px;">음식 목록</div>
                    <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: var(--text-main);">
                        ${(meal.foods || []).map(f => `<li style="margin-bottom: 4px;">${f.name} <span style="color: var(--text-muted); font-size: 12px;">(${f.kcal} kcal)</span></li>`).join('')}
                    </ul>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed var(--border-color); padding-top: 12px; margin-bottom: ${meal.memo ? '12px' : '0'};">
                    <span style="font-weight: 600; font-size: 14px;">총 칼로리</span>
                    <span style="font-weight: 700; color: var(--primary);">${meal.totalCalories || 0} kcal</span>
                </div>
                ${meal.memo ? `<div style="font-size: 13px; color: var(--text-muted); background: var(--bg-color); padding: 10px; border-radius: 6px;">${meal.memo}</div>` : ''}
            </div>
        `;
    },

    renderBodyPhotoSection: function(photos) {
        let content = '';
        if (photos.length === 0) {
            content = '<div style="text-align: center; padding: 20px; color: var(--text-muted); background: var(--bg-color); border-radius: 8px; font-size: 14px;">아직 등록된 사진이 없습니다.</div>';
        } else {
            const listHtml = photos.map(p => `
                <div class="body-photo-thumb" data-id="${p.id}" style="display: inline-block; margin-right: 12px; cursor: pointer;">
                    <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 4px; text-align: center;">${p.date}</div>
                    <img src="${p.photoBase64}" style="width: 100px; height: 100px; object-fit: cover; border-radius: 12px; border: 1px solid var(--border-color); box-shadow: var(--shadow);">
                </div>
            `).join('');
            content = `<div style="overflow-x: auto; white-space: nowrap; padding-bottom: 8px;">${listHtml}</div>`;
        }

        return `
            <div class="card" style="background: var(--card-bg); border-radius: var(--radius); padding: 20px; box-shadow: var(--shadow); margin-bottom: 24px;">
                <h3 style="margin-top: 0; margin-bottom: 16px;">📸 바디 포토 갤러리</h3>
                ${content}
            </div>
        `;
    },

    renderBodyPhotoModal: function(photo) {
        return `
            <div class="modal-content" style="background: var(--card-bg); width: 100%; height: 100%; max-width: none; margin: 0; border-radius: 0; padding: 0; display: flex; flex-direction: column;">
                <header style="display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; background: rgba(0,0,0,0.8); color: white;">
                    <div style="font-weight: 600;">${photo.date}</div>
                    <div style="display: flex; gap: 16px;">
                        <button class="icon-btn btn-delete-photo" data-id="${photo.id}" style="color: var(--danger);"><i class="fas fa-trash"></i></button>
                        <button class="icon-btn btn-close-photo" style="color: white;"><i class="fas fa-times"></i></button>
                    </div>
                </header>
                <div style="flex: 1; background: black; display: flex; align-items: center; justify-content: center; overflow: hidden;">
                    <img src="${photo.photoBase64}" style="max-width: 100%; max-height: 100%; object-fit: contain;">
                </div>
                ${photo.memo ? `<div style="padding: 20px; background: rgba(0,0,0,0.8); color: white;"><div style="font-size: 14px; line-height: 1.5;">${photo.memo}</div></div>` : ''}
            </div>
        `;
    },

    renderMealModal: function(existingMeal = null) {
        const m = existingMeal || { mealType: 'breakfast', photoBase64: '', foods: [{ name: '', kcal: 0 }], memo: '', totalCalories: 0 };
        const isEdit = !!existingMeal;
        
        return `
            <div class="modal-content" style="background: var(--card-bg); width: 95%; max-width: 500px; margin: 20px auto; border-radius: var(--radius); padding: 24px; box-shadow: 0 10px 30px rgba(0,0,0,0.2); max-height: 90vh; overflow-y: auto;">
                <h3 style="margin-top: 0; margin-bottom: 20px;">${isEdit ? '식단 기록 수정' : '식단 기록 추가'}</h3>
                
                <div style="display: flex; gap: 8px; margin-bottom: 20px; flex-wrap: wrap;" id="meal-type-container">
                    ${['breakfast', 'lunch', 'dinner', 'snack'].map(type => {
                        const labels = { 'breakfast': '🌅 아침', 'lunch': '☀️ 점심', 'dinner': '🌙 저녁', 'snack': '🍎 간식' };
                        const active = m.mealType === type;
                        const bg = active ? 'var(--primary)' : 'var(--bg-color)';
                        const color = active ? 'white' : 'var(--text-main)';
                        const border = active ? 'transparent' : 'var(--border-color)';
                        return `<button type="button" class="btn btn-meal-type" data-type="${type}" style="flex:1; padding: 10px 0; background: ${bg}; color: ${color}; border: 1px solid ${border}; font-size: 14px; min-width: 60px;">${labels[type]}</button>`;
                    }).join('')}
                </div>
                
                <input type="hidden" id="meal-selected-type" value="${m.mealType}">

                <div style="margin-bottom: 20px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 600; font-size: 14px;">음식 사진 (선택)</label>
                    <div id="meal-photo-preview" style="width: 100%; height: 160px; background: var(--bg-color); border: 2px dashed var(--border-color); border-radius: 8px; display: flex; align-items: center; justify-content: center; overflow: hidden; margin-bottom: 12px; position: relative; cursor: pointer;">
                        ${m.photoBase64 ? `<img src="${m.photoBase64}" style="width: 100%; height: 100%; object-fit: cover;">` : `<div style="text-align: center; color: var(--text-muted); pointer-events:none;"><i class="fas fa-camera" style="font-size: 24px; margin-bottom: 8px; display: block;"></i><span>터치해서 사진 등록</span></div>`}
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <button type="button" class="btn w-100" id="btn-camera" style="background: var(--bg-color); color: var(--text-main); border: 1px solid var(--border-color);"><i class="fas fa-camera"></i> 사진 촬영</button>
                        <button type="button" class="btn w-100" id="btn-gallery" style="background: var(--bg-color); color: var(--text-main); border: 1px solid var(--border-color);"><i class="far fa-images"></i> 갤러리</button>
                    </div>
                    <input type="file" id="meal-camera-input" accept="image/*" capture="environment" style="display: none;">
                    <input type="file" id="meal-gallery-input" accept="image/*" style="display: none;">
                    <input type="hidden" id="meal-photo-b64" value="${m.photoBase64 || ''}">
                </div>

                <div style="margin-bottom: 20px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                        <label style="font-weight: 600; font-size: 14px; margin: 0;">음식 항목</label>
                        <button type="button" class="btn" id="btn-add-food-row" style="background: transparent; color: var(--primary); border: none; padding: 0; font-size: 14px; font-weight: 600;">+ 음식 추가</button>
                    </div>
                    <div id="meal-foods-container" style="display: flex; flex-direction: column; gap: 8px;">
                        <!-- JS Render inside bind function, but we can seed initial -->
                    </div>
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 12px; padding-top: 12px; border-top: 1px dashed var(--border-color);">
                        <span style="font-weight: 600;">총 칼로리</span>
                        <div style="display: flex; align-items: center; gap: 4px;">
                            <input type="number" id="meal-total-cal" value="${m.totalCalories}" readonly style="width: 80px; text-align: right; border: none; background: transparent; font-weight: 700; color: var(--primary); font-size: 16px;">
                            <span style="font-weight: 600; color: var(--primary);">kcal</span>
                        </div>
                    </div>
                </div>

                <div style="margin-bottom: 24px;">
                    <label style="display: block; margin-bottom: 8px; font-weight: 600; font-size: 14px;">메모 (선택)</label>
                    <textarea id="meal-memo" placeholder="식단에 대한 간단한 메모를 남겨보세요." style="width: 100%; height: 80px; padding: 12px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-color); color: var(--text-main); resize: none;">${m.memo}</textarea>
                </div>

                <div style="display: flex; gap: 12px;">
                    <button type="button" class="btn btn-cancel w-100" style="background: var(--bg-color); color: var(--text-main); border: 1px solid var(--border-color);">취소</button>
                    <button type="button" class="btn btn-primary w-100" id="btn-save-meal">${isEdit ? '수정' : '저장'}</button>
                </div>
            </div>
        `;
    }
};
