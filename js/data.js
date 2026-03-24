// Data management using LocalStorage

const DB_KEY = 'fitmanager_pro_data';

const initialData = {
    members: [],
    measurements: [],
    routines: [],
    records: [],
    lessons: [],
    meals: [],
    bodyPhotos: [],
    users: [],
    settings: {
        theme: 'light',
        trainerName: '트레이너',
        adminPin: '0000'
    }
};

const DataStore = {
    getData: function() {
        const data = localStorage.getItem(DB_KEY);
        if (!data) {
            localStorage.setItem(DB_KEY, JSON.stringify(initialData));
            return initialData;
        }
        const parsed = JSON.parse(data);
        if (!parsed.users) parsed.users = [];
        if (!parsed.meals) parsed.meals = [];
        if (!parsed.bodyPhotos) parsed.bodyPhotos = [];
        if (!parsed.settings.adminPin) parsed.settings.adminPin = '0000';
        return parsed;
    },
    
    saveData: function(data) {
        localStorage.setItem(DB_KEY, JSON.stringify(data));
    },

    // Example methods
    getMembers: function() {
        return this.getData().members;
    },
    
    addMember: function(member) {
        const data = this.getData();
        member.id = Date.now().toString();
        member.createdAt = new Date().toISOString();
        data.members.push(member);
        data.users.push({ memberId: member.id, password: '0000' });
        this.saveData(data);
        return member;
    },

    getMemberMeasurements: function(memberId) {
        return this.getData().measurements.filter(m => m.memberId === memberId).sort((a,b) => new Date(a.date) - new Date(b.date));
    },

    addMeasurement: function(measurement) {
        const data = this.getData();
        measurement.id = Date.now().toString();
        data.measurements.push(measurement);
        this.saveData(data);
        return measurement;
    },

    getRoutines: function(memberId) {
        return this.getData().routines.filter(r => r.memberId === memberId);
    },
    addRoutine: function(routine) {
        const data = this.getData();
        routine.id = Date.now().toString();
        data.routines.push(routine);
        this.saveData(data);
        return routine;
    },
    updateRoutine: function(routineId, updateData) {
        const data = this.getData();
        const index = data.routines.findIndex(r => r.id === routineId);
        if (index !== -1) {
            data.routines[index] = { ...data.routines[index], ...updateData };
            this.saveData(data);
        }
    },
    deleteRoutine: function(routineId) {
        const data = this.getData();
        data.routines = data.routines.filter(r => r.id !== routineId);
        this.saveData(data);
    },
    getRecords: function(memberId, dateStr) {
        const records = this.getData().records.filter(r => r.memberId === memberId);
        if (dateStr) {
            return records.filter(r => r.date === dateStr);
        }
        return records;
    },
    addRecord: function(record) {
        const data = this.getData();
        record.id = Date.now().toString();
        data.records.push(record);
        this.saveData(data);
        return record;
    },
    updateRecord: function(recordId, updateData) {
        const data = this.getData();
        const index = data.records.findIndex(r => r.id === recordId);
        if (index !== -1) {
            data.records[index] = { ...data.records[index], ...updateData };
            this.saveData(data);
        }
    },
    updateMember: function(memberId, updateData) {
        const data = this.getData();
        const index = data.members.findIndex(m => m.id === memberId);
        if (index !== -1) {
            data.members[index] = { ...data.members[index], ...updateData };
            this.saveData(data);
        }
    },
    deleteMember: function(memberId) {
        const data = this.getData();
        data.members = data.members.filter(m => m.id !== memberId);
        data.measurements = data.measurements.filter(m => m.memberId !== memberId);
        data.routines = data.routines.filter(r => r.memberId !== memberId);
        data.records = data.records.filter(r => r.memberId !== memberId);
        data.lessons = data.lessons.filter(l => l.memberId !== memberId);
        data.meals = data.meals.filter(m => m.memberId !== memberId);
        data.bodyPhotos = data.bodyPhotos.filter(p => p.memberId !== memberId);
        data.users = data.users.filter(u => u.memberId !== memberId);
        this.saveData(data);
    },
    getLessonNote: function(memberId, dateStr) {
        return this.getData().lessons.find(l => l.memberId === memberId && l.date === dateStr) || null;
    },
    saveLessonNote: function(memberId, dateStr, comment) {
        const data = this.getData();
        const lesson = data.lessons.find(l => l.memberId === memberId && l.date === dateStr);
        if (lesson) {
            lesson.comment = comment;
        } else {
            data.lessons.push({ id: Date.now().toString(), memberId, date: dateStr, comment });
        }
        this.saveData(data);
    },
    getMeals: function(memberId, dateStr) {
        const meals = this.getData().meals.filter(m => m.memberId === memberId);
        if (dateStr) return meals.filter(m => m.date === dateStr);
        return meals;
    },
    addMeal: function(meal) {
        const data = this.getData();
        meal.id = Date.now().toString();
        data.meals.push(meal);
        this.saveData(data);
        return meal;
    },
    updateMeal: function(mealId, updateData) {
        const data = this.getData();
        const index = data.meals.findIndex(m => m.id === mealId);
        if (index !== -1) {
            data.meals[index] = { ...data.meals[index], ...updateData };
            this.saveData(data);
        }
    },
    deleteMeal: function(mealId) {
        const data = this.getData();
        data.meals = data.meals.filter(m => m.id !== mealId);
        this.saveData(data);
    },
    getBodyPhotos: function(memberId) {
        const photos = this.getData().bodyPhotos.filter(p => p.memberId === memberId);
        return photos.sort((a, b) => new Date(b.date) - new Date(a.date));
    },
    addBodyPhoto: function(memberId, dateStr, photoBase64, memo = '') {
        const data = this.getData();
        const photo = { id: Date.now().toString(), memberId, date: dateStr, photoBase64, memo };
        data.bodyPhotos.push(photo);
        this.saveData(data);
        return photo;
    },
    deleteBodyPhoto: function(photoId) {
        const data = this.getData();
        data.bodyPhotos = data.bodyPhotos.filter(p => p.id !== photoId);
        this.saveData(data);
    },
    getWorkoutDates: function(memberId) {
        const records = this.getData().records.filter(r => r.memberId === memberId);
        const dateMap = {};
        
        records.forEach(r => {
            if (!dateMap[r.date]) {
                dateMap[r.date] = { date: r.date, totalCount: 0, checkedCount: 0, achieveRate: 0 };
            }
            dateMap[r.date].totalCount++;
            if (r.checked) {
                dateMap[r.date].checkedCount++;
            }
        });
        
        return Object.values(dateMap).map(info => {
            info.achieveRate = Math.round((info.checkedCount / info.totalCount) * 100);
            return info;
        });
    },
    
    setMemberPassword: function(memberId, password) {
        const data = this.getData();
        const user = data.users.find(u => u.memberId === memberId);
        if (user) {
            user.password = password;
        } else {
            data.users.push({ memberId, password });
        }
        this.saveData(data);
    },
    verifyMemberPassword: function(memberId, password) {
        const data = this.getData();
        const user = data.users.find(u => u.memberId === memberId);
        return user ? user.password === password : false;
    },
    verifyAdminPin: function(pin) {
        const data = this.getData();
        return data.settings.adminPin === pin;
    },
    getCurrentUser: function() {
        const session = localStorage.getItem('fitmanager_session');
        return session ? JSON.parse(session) : null;
    },
    setCurrentUser: function(role, memberId = null) {
        localStorage.setItem('fitmanager_session', JSON.stringify({ role, memberId }));
    },
    clearCurrentUser: function() {
        localStorage.removeItem('fitmanager_session');
    }
};

// Seed some initial data if empty for demo purposes
if (DataStore.getMembers().length === 0) {
    DataStore.addMember({
        name: '홍길동',
        gender: 'male',
        target: ['다이어트', '근력 강화'],
        lastWorkout: '2023-10-20',
        height: 175,
        birthDate: '1990-05-15'
    });
}
