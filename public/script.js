document.addEventListener('DOMContentLoaded', () => {
    const scheduleList = document.getElementById('schedule-list');
    const categorySearch = document.getElementById('categorySearch');

    // Mock data for talks
    const talksData = [
        {
            title: 'The Future of AI in Software Development',
            speakers: ['Dr. Ada Lovelace'],
            category: ['AI', 'Software Engineering'],
            duration: 60, // minutes
            description: 'Explore how artificial intelligence is transforming the landscape of software development, from automated code generation to intelligent debugging.'
        },
        {
            title: 'Mastering Modern JavaScript Frameworks',
            speakers: ['John Doe', 'Jane Smith'],
            category: ['JavaScript', 'Web Development'],
            duration: 60,
            description: 'A deep dive into the latest features and best practices for popular JavaScript frameworks like React, Vue, and Angular.'
        },
        {
            title: 'Cloud Native Architectures with Kubernetes',
            speakers: ['Alice Johnson'],
            category: ['Cloud', 'DevOps', 'Kubernetes'],
            duration: 60,
            description: 'Learn how to design and implement scalable, resilient cloud-native applications using Kubernetes and related technologies.'
        },
        {
            title: 'Data Science for Developers: A Practical Guide',
            speakers: ['Bob Williams'],
            category: ['Data Science', 'Machine Learning'],
            duration: 60,
            description: 'An introduction to essential data science concepts and tools for software developers looking to integrate data-driven insights.'
        },
        {
            title: 'Secure Coding Practices for Web Applications',
            speakers: ['Charlie Brown'],
            category: ['Security', 'Web Development'],
            duration: 60,
            description: 'Understand common web vulnerabilities and implement secure coding practices to protect your applications and user data.'
        },
        {
            title: 'Introduction to Quantum Computing',
            speakers: ['Dr. Eva Green'],
            category: ['Quantum Computing', 'Emerging Tech'],
            duration: 60,
            description: 'A beginner-friendly introduction to the principles of quantum mechanics and their application in quantum computing.'
        }
    ];

    // Function to format time
    const formatTime = (date) => {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    // Generate schedule
    const generateSchedule = (talks) => {
        let currentHour = 10; // Event starts at 10:00 AM
        let currentMinute = 0;
        const schedule = [];

        talks.forEach((talk, index) => {
            const startTime = new Date(2026, 3, 23, currentHour, currentMinute); // Year, Month (0-11), Day, Hour, Minute
            currentMinute += talk.duration;
            let endTime = new Date(2026, 3, 23, currentHour, currentMinute);

            // Adjust hour if minutes exceed 60
            if (endTime.getMinutes() >= 60) {
                endTime.setHours(endTime.getHours() + Math.floor(endTime.getMinutes() / 60));
                endTime.setMinutes(endTime.getMinutes() % 60);
            }

            schedule.push({
                type: 'talk',
                ...talk,
                startTime: formatTime(startTime),
                endTime: formatTime(endTime)
            });

            // Add transition time if it's not the last talk and not before lunch
            if (index < talks.length - 1 && index !== 2) { // Assuming lunch is after the 3rd talk
                currentMinute += 10; // 10 minutes transition
                if (currentMinute >= 60) {
                    currentHour += Math.floor(currentMinute / 60);
                    currentMinute = currentMinute % 60;
                }
            }
        });

        // Insert lunch break (assuming it's after the 3rd talk)
        const lunchStartTime = new Date(2026, 3, 23, 13, 20); // 13:20 PM
        const lunchEndTime = new Date(lunchStartTime.getTime() + 60 * 60 * 1000); // 1 hour lunch

        schedule.splice(3, 0, { // Insert after the 3rd talk (index 2 + 1 = 3)
            type: 'break',
            title: 'Lunch Break',
            startTime: formatTime(lunchStartTime),
            endTime: formatTime(lunchEndTime),
            duration: 60
        });

        return schedule;
    };

    const fullSchedule = generateSchedule(talksData);

    // Function to render the schedule to the DOM
    const renderSchedule = (filteredSchedule) => {
        scheduleList.innerHTML = ''; // Clear previous schedule

        filteredSchedule.forEach(item => {
            const div = document.createElement('div');
            div.classList.add('schedule-item');
            if (item.type === 'talk') {
                div.classList.add('talk');
                div.innerHTML = `
                    <p class="time">${item.startTime} - ${item.endTime}</p>
                    <h3>${item.title}</h3>
                    <p class="speakers">Speaker(s): ${item.speakers.join(', ')}</p>
                    <p class="categories">Categories: ${item.category.join(', ')}</p>
                    <p class="description">${item.description}</p>
                `;
            } else if (item.type === 'break') {
                div.classList.add('break');
                div.innerHTML = `
                    <p class="time">${item.startTime} - ${item.endTime}</p>
                    <h3>${item.title}</h3>
                `;
            }
            scheduleList.appendChild(div);
        });
    };

    // Initial render of the full schedule
    renderSchedule(fullSchedule);

    // Search functionality
    categorySearch.addEventListener('keyup', (event) => {
        const searchTerm = event.target.value.toLowerCase();
        const filteredTalks = talksData.filter(talk =>
            talk.category.some(cat => cat.toLowerCase().includes(searchTerm))
        );

        const filteredSchedule = generateSchedule(filteredTalks); // Re-generate schedule with filtered talks

        // Preserve non-talk items (like lunch) when searching
        const finalFilteredSchedule = fullSchedule.map(item => {
            if (item.type === 'break') {
                return item;
            } else if (item.type === 'talk') {
                // Check if this talk is in the filteredTalks array
                const foundTalk = filteredTalks.find(ft => ft.title === item.title);
                return foundTalk ? item : null;
            }
            return null;
        }).filter(Boolean); // Remove null entries

        renderSchedule(finalFilteredSchedule);
    });
});
