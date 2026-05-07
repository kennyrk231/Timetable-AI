<script>
    // script.js

    // --- 1. Core Data Structures ---
    // Define all your courses, their types, codes, and associated faculty
    const coursesData = {
        "Theory": [
            { code: "MTH102", name: "Maths", faculty: ["Dr. Smith", "Prof. Jones"] },
            { code: "BHN101", name: "BHN", faculty: ["Dr. Eva Green", "Prof. David Lee"] },
            { code: "PHY101", name: "Physics", faculty: ["Dr. Alice Brown", "Prof. Bob White"] },
            
            // Add more theory courses if needed based on your data
        ],
        "Lab": [
            { code: "ENG104", name: "English Comm. Lab", faculty: ["Ms. Emily Clark", "Mr. Frank Miller"] },
            { code: "ECE103", name: "Electronics Lab", faculty: ["Dr. George Wilson", "Prof. Helen Young"] },
            // Add more lab courses if needed based on your data
        ],
        "Theory+Lab": [
            { code: "PHY201", name: "Physics with Lab", faculty: ["Dr. Ivan Petro", "Prof. Kelly King"], hasTheory: true, hasLab: true },
            // New additions as requested for Theory+Lab
            { code: "WEB201L", name: "Web Tech with Lab", faculty: ["Dr. Alice Brown", "Prof. Bob White"], hasTheory: true, hasLab: true },
            { code: "CPP206L", name: "C++ Programming with Lab", faculty: ["Dr. Charles Davis", "Prof. Diana Prince"], hasTheory: true, hasLab: true }
        ]
    };

    // Faculty data, mapping faculty names to the courses they can teach (by course code)
    const facultyData = {
        "Dr. Smith": ["MTH102"],
        "Prof. Jones": ["MTH102", "COMP201"],
        "Dr. Eva Green": ["BHN101"],
        "Prof. David Lee": ["BHN101"],
        "Ms. Emily Clark": ["ENG104"],
        "Mr. Frank Miller": ["ENG104"],
        "Dr. George Wilson": ["ECE103"],
        "Prof. Helen Young": ["ECE103"],
        "Dr. Alice Brown": ["PHY101", "WEB201L"], // Added WEB201L
        "Prof. Bob White": ["PHY101", "WEB201L"], // Added WEB201L
        "Dr. Charles Davis": ["CPP106", "CPP206L"], // Added CPP206L
        "Prof. Diana Prince": ["CPP106", "CPP206L"], // Added CPP206L
        "Dr. Ivan Petro": ["PHY201"],
        "Prof. Kelly King": ["PHY201"]
    };

    // Map of all possible theory and lab slots to their cell IDs and whether they are morning/evening.
    // This is crucial for session filtering and conflict detection.
    // Keys are the dropdown option values, values are objects containing actual HTML cell IDs and session type.
    const allTheorySlots = {
        "A1": { cells: ["A1_MON", "A1_WED", "A1_FRI"], session: "Morning" },
        "A2": { cells: ["A2_MON", "A2_WED", "A2_FRI"], session: "Evening" },
        "B1": { cells: ["B1_TUE", "B1_WED", "B1_THU"], session: "Morning" },
        "B2": { cells: ["B2_TUE", "B2_WED", "B2_THU"], session: "Evening" },
        "C1": { cells: ["C1_WED", "C1_THU", "C1_FRI"], session: "Morning" },
        "C2": { cells: ["C2_WED", "C2_THU", "C2_FRI"], session: "Evening" },
        "D1": { cells: ["D1_MON", "D1_THU"], session: "Morning" },
        "D2": { cells: ["D2_MON", "D2_THU"], session: "Evening" },
        "E1": { cells: ["E1_TUE", "E1_FRI"], session: "Morning" },
        "E2": { cells: ["E2_TUE", "E2_FRI"], session: "Evening" },
        "F1": { cells: ["F1_MON", "F1_WED"], session: "Morning" },
        "F2": { cells: ["F2_MON", "F2_WED"], session: "Evening" },
        "G1": { cells: ["G1_TUE", "G1_THU"], session: "Morning" },
        "G2": { cells: ["G2_TUE", "G2_THU"], session: "Evening" },
        "TC1": { cells: ["TC1_MON"], session: "Morning" },
        "TC2": { cells: ["TC2_MON"], session: "Evening" },
        "TA1": { cells: ["TA1_TUE"], session: "Morning" },
        "TA2": { cells: ["TA2_TUE"], session: "Evening" },
        "TB1": { cells: ["TB1_FRI"], session: "Morning" },
        "TB2": { cells: ["TB2_FRI"], session: "Evening" }
    };

    const allLabSlots = {
        "L1-L2": { cells: ["L1_MON", "L2_MON"], session: "Morning" },
        "L3-L4": { cells: ["L3_MON", "L4_MON"], session: "Morning" },
        "L5-L6": { cells: ["L5_TUE", "L6_TUE"], session: "Morning" },
        "L7-L8": { cells: ["L7_TUE", "L8_TUE"], session: "Morning" },
        "L9-L10": { cells: ["L9_WED", "L10_WED"], session: "Morning" },
        "L11-L12": { cells: ["L11_WED", "L12_WED"], session: "Morning" },
        "L13-L14": { cells: ["L13_THU", "L14_THU"], session: "Morning" },
        "L15-L16": { cells: ["L15_THU", "L16_THU"], session: "Morning" },
        "L17-L18": { cells: ["L17_FRI", "L18_FRI"], session: "Morning" },
        "L19-L20": { cells: ["L19_FRI", "L20_FRI"], session: "Morning" },
        "L21-L22": { cells: ["L21_MON", "L22_MON"], session: "Evening" },
        "L23-L24": { cells: ["L23_MON", "L24_MON"], session: "Evening" },
        "L25-L26": { cells: ["L25_TUE", "L26_TUE"], session: "Evening" },
        "L27-L28": { cells: ["L27_TUE", "L28_TUE"], session: "Evening" },
        "L29-L30": { cells: ["L29_WED", "L30_WED"], session: "Evening" },
        "L31-L32": { cells: ["L31_WED", "L32_WED"], session: "Evening" },
        "L33-L34": { cells: ["L33_THU", "L34_THU"], session: "Evening" },
        "L35-L36": { cells: ["L35_THU", "L36_THU"], session: "Evening" },
        "L37-L38": { cells: ["L37_FRI", "L38_FRI"], session: "Evening" },
        "L39-L40": { cells: ["L39_FRI", "L40_FRI"], session: "Evening" }
    };

    // This object tracks currently occupied slots in the timetable.
    // Key: cell ID (e.g., "A1_MON"), Value: {courseName, faculty, courseCode, type, role (Theory/Lab)}
    const occupiedSlots = {};

    // Map HTML cell IDs to their logical neighbors for conflict detection.
    // This is critical for Requirements 13, 14, 15.
    // Mapping needs to be precise based on your timetable's visual structure.
    const slotRelationships = {
        // Theory slots and the lab slots directly below them (or potentially below them in the same time block)
        // 'belowLab' is for inter-course conflicts (Theory A clashes with Lab B)
        // 'canPrecedeLab' is for intra-course sequential validation (Theory+Lab course, theory part must precede lab part)
        "A1_MON": {
            belowLab: ["L1_MON", "L2_MON"],
            canPrecedeLab: ["L1_MON", "L2_MON", "L3_MON", "L4_MON"] // A1 (9:00-9:50) can precede any morning lab on MON
        },
        "F1_MON": {
            belowLab: ["L1_MON", "L2_MON"],
            canPrecedeLab: ["L1_MON", "L2_MON", "L3_MON", "L4_MON"] // F1 (9:55-10:45) can precede any morning lab on MON
        },
        "D1_MON": {
            belowLab: ["L3_MON", "L4_MON"],
            canPrecedeLab: ["L3_MON", "L4_MON"] // D1 (10:50-11:40) can precede L3-L4
        },
        "TC1_MON": {
            belowLab: ["L3_MON", "L4_MON"],
            canPrecedeLab: ["L3_MON", "L4_MON"] // TC1 (11:45-12:35) can precede L3-L4
        },

        "B1_TUE": {
            belowLab: ["L5_TUE", "L6_TUE"],
            canPrecedeLab: ["L5_TUE", "L6_TUE", "L7_TUE", "L8_TUE"]
        },
        "G1_TUE": {
            belowLab: ["L5_TUE", "L6_TUE"],
            canPrecedeLab: ["L5_TUE", "L6_TUE", "L7_TUE", "L8_TUE"]
        },
        "E1_TUE": {
            belowLab: ["L7_TUE", "L8_TUE"],
            canPrecedeLab: ["L7_TUE", "L8_TUE"]
        },
        "TA1_TUE": {
            belowLab: ["L7_TUE", "L8_TUE"],
            canPrecedeLab: ["L7_TUE", "L8_TUE"]
        },

        "C1_WED": {
            belowLab: ["L9_WED", "L10_WED"],
            canPrecedeLab: ["L9_WED", "L10_WED", "L11_WED", "L12_WED"]
        },
        "A1_WED": {
            belowLab: ["L9_WED", "L10_WED"],
            canPrecedeLab: ["L9_WED", "L10_WED", "L11_WED", "L12_WED"]
        },
        "F1_WED": {
            belowLab: ["L11_WED", "L12_WED"],
            canPrecedeLab: ["L11_WED", "L12_WED"]
        },
        "B1_WED": {
            belowLab: ["L11_WED", "L12_WED"],
            canPrecedeLab: ["L11_WED", "L12_WED"]
        },

        "D1_THU": {
            belowLab: ["L13_THU", "L14_THU"],
            canPrecedeLab: ["L13_THU", "L14_THU", "L15_THU", "L16_THU"]
        },
        "B1_THU": {
            belowLab: ["L13_THU", "L14_THU"],
            canPrecedeLab: ["L13_THU", "L14_THU", "L15_THU", "L16_THU"]
        },
        "G1_THU": {
            belowLab: ["L15_THU", "L16_THU"],
            canPrecedeLab: ["L15_THU", "L16_THU"]
        },
        "C1_THU": {
            belowLab: ["L15_THU", "L16_THU"],
            canPrecedeLab: ["L15_THU", "L16_THU"]
        },

        "E1_FRI": {
            belowLab: ["L17_FRI", "L18_FRI"],
            canPrecedeLab: ["L17_FRI", "L18_FRI", "L19_FRI", "L20_FRI"]
        },
        "C1_FRI": {
            belowLab: ["L17_FRI", "L18_FRI"],
            canPrecedeLab: ["L17_FRI", "L18_FRI", "L19_FRI", "L20_FRI"]
        },
        "A1_FRI": {
            belowLab: ["L19_FRI", "L20_FRI"],
            canPrecedeLab: ["L19_FRI", "L20_FRI"]
        },
        "TB1_FRI": {
            belowLab: ["L19_FRI", "L20_FRI"],
            canPrecedeLab: ["L19_FRI", "L20_FRI"]
        },

        // Lab slots and the theory slots directly above them
        // 'aboveTheory' is for inter-course conflicts (Lab A clashes with Theory B)
        // 'canFollowTheory' is for intra-course sequential validation (Theory+Lab course, lab part must follow theory part)
        "L1_MON": {
            aboveTheory: ["A1_MON", "F1_MON"],
            canFollowTheory: ["A1_MON", "F1_MON"]
        },
        "L2_MON": {
            aboveTheory: ["A1_MON", "F1_MON"],
            canFollowTheory: ["A1_MON", "F1_MON"]
        },
        "L3_MON": {
            aboveTheory: ["D1_MON", "TC1_MON"],
            canFollowTheory: ["A1_MON", "F1_MON", "D1_MON", "TC1_MON"] // L3-L4 can follow any morning theory
        },
        "L4_MON": {
            aboveTheory: ["D1_MON", "TC1_MON"],
            canFollowTheory: ["A1_MON", "F1_MON", "D1_MON", "TC1_MON"]
        },

        "L5_TUE": {
            aboveTheory: ["B1_TUE", "G1_TUE"],
            canFollowTheory: ["B1_TUE", "G1_TUE"]
        },
        "L6_TUE": {
            aboveTheory: ["B1_TUE", "G1_TUE"],
            canFollowTheory: ["B1_TUE", "G1_TUE"]
        },
        "L7_TUE": {
            aboveTheory: ["E1_TUE", "TA1_TUE"],
            canFollowTheory: ["B1_TUE", "G1_TUE", "E1_TUE", "TA1_TUE"]
        },
        "L8_TUE": {
            aboveTheory: ["E1_TUE", "TA1_TUE"],
            canFollowTheory: ["B1_TUE", "G1_TUE", "E1_TUE", "TA1_TUE"]
        },

        "L9_WED": {
            aboveTheory: ["C1_WED", "A1_WED"],
            canFollowTheory: ["C1_WED", "A1_WED"]
        },
        "L10_WED": {
            aboveTheory: ["C1_WED", "A1_WED"],
            canFollowTheory: ["C1_WED", "A1_WED"]
        },
        "L11_WED": {
            aboveTheory: ["F1_WED", "B1_WED"],
            canFollowTheory: ["C1_WED", "A1_WED", "F1_WED", "B1_WED"]
        },
        "L12_WED": {
            aboveTheory: ["F1_WED", "B1_WED"],
            canFollowTheory: ["C1_WED", "A1_WED", "F1_WED", "B1_WED"]
        },

        "L13_THU": {
            aboveTheory: ["D1_THU", "B1_THU"],
            canFollowTheory: ["D1_THU", "B1_THU"]
        },
        "L14_THU": {
            aboveTheory: ["D1_THU", "B1_THU"],
            canFollowTheory: ["D1_THU", "B1_THU"]
        },
        "L15_THU": {
            aboveTheory: ["G1_THU", "C1_THU"],
            canFollowTheory: ["D1_THU", "B1_THU", "G1_THU", "C1_THU"]
        },
        "L16_THU": {
            aboveTheory: ["G1_THU", "C1_THU"],
            canFollowTheory: ["D1_THU", "B1_THU", "G1_THU", "C1_THU"]
        },

        "L17_FRI": {
            aboveTheory: ["E1_FRI", "C1_FRI"],
            canFollowTheory: ["E1_FRI", "C1_FRI"]
        },
        "L18_FRI": {
            aboveTheory: ["E1_FRI", "C1_FRI"],
            canFollowTheory: ["E1_FRI", "C1_FRI"]
        },
        "L19_FRI": {
            aboveTheory: ["A1_FRI", "TB1_FRI"],
            canFollowTheory: ["E1_FRI", "C1_FRI", "A1_FRI", "TB1_FRI"]
        },
        "L20_FRI": {
            aboveTheory: ["A1_FRI", "TB1_FRI"],
            canFollowTheory: ["E1_FRI", "C1_FRI", "A1_FRI", "TB1_FRI"]
        },

        // Evening slots - relationships
        "A2_MON": {
            belowLab: ["L21_MON", "L22_MON"],
            canPrecedeLab: ["L21_MON", "L22_MON", "L23_MON", "L24_MON"]
        },
        "F2_MON": {
            belowLab: ["L21_MON", "L22_MON"],
            canPrecedeLab: ["L21_MON", "L22_MON", "L23_MON", "L24_MON"]
        },
        "D2_MON": {
            belowLab: ["L23_MON", "L24_MON"],
            canPrecedeLab: ["L23_MON", "L24_MON"]
        },
        "TC2_MON": {
            belowLab: ["L23_MON", "L24_MON"],
            canPrecedeLab: ["L23_MON", "L24_MON"]
        },

        "B2_TUE": {
            belowLab: ["L25_TUE", "L26_TUE"],
            canPrecedeLab: ["L25_TUE", "L26_TUE", "L27_TUE", "L28_TUE"]
        },
        "G2_TUE": {
            belowLab: ["L25_TUE", "L26_TUE"],
            canPrecedeLab: ["L25_TUE", "L26_TUE", "L27_TUE", "L28_TUE"]
        },
        "E2_TUE": {
            belowLab: ["L27_TUE", "L28_TUE"],
            canPrecedeLab: ["L27_TUE", "L28_TUE"]
        },
        "TA2_TUE": {
            belowLab: ["L27_TUE", "L28_TUE"],
            canPrecedeLab: ["L27_TUE", "L28_TUE"]
        },

        "C2_WED": {
            belowLab: ["L29_WED", "L30_WED"],
            canPrecedeLab: ["L29_WED", "L30_WED", "L31_WED", "L32_WED"]
        },
        "A2_WED": {
            belowLab: ["L29_WED", "L30_WED"],
            canPrecedeLab: ["L29_WED", "L30_WED", "L31_WED", "L32_WED"]
        },
        "F2_WED": {
            belowLab: ["L31_WED", "L32_WED"],
            canPrecedeLab: ["L31_WED", "L32_WED"]
        },
        "B2_WED": {
            belowLab: ["L31_WED", "L32_WED"],
            canPrecedeLab: ["L31_WED", "L32_WED"]
        },

        "D2_THU": {
            belowLab: ["L33_THU", "L34_THU"],
            canPrecedeLab: ["L33_THU", "L34_THU", "L35_THU", "L36_THU"]
        },
        "B2_THU": {
            belowLab: ["L33_THU", "L34_THU"],
            canPrecedeLab: ["L33_THU", "L34_THU", "L35_THU", "L36_THU"]
        },
        "G2_THU": {
            belowLab: ["L35_THU", "L36_THU"],
            canPrecedeLab: ["L35_THU", "L36_THU"]
        },
        "C2_THU": {
            belowLab: ["L35_THU", "L36_THU"],
            canPrecedeLab: ["L35_THU", "L36_THU"]
        },

        "E2_FRI": {
            belowLab: ["L37_FRI", "L38_FRI"],
            canPrecedeLab: ["L37_FRI", "L38_FRI", "L39_FRI", "L40_FRI"]
        },
        "C2_FRI": {
            belowLab: ["L37_FRI", "L38_FRI"],
            canPrecedeLab: ["L37_FRI", "L38_FRI", "L39_FRI", "L40_FRI"]
        },
        "A2_FRI": {
            belowLab: ["L39_FRI", "L40_FRI"],
            canPrecedeLab: ["L39_FRI", "L40_FRI"]
        },
        "TB2_FRI": {
            belowLab: ["L39_FRI", "L40_FRI"],
            canPrecedeLab: ["L39_FRI", "L40_FRI"]
        },

        "L21_MON": {
            aboveTheory: ["A2_MON", "F2_MON"],
            canFollowTheory: ["A2_MON", "F2_MON"]
        },
        "L22_MON": {
            aboveTheory: ["A2_MON", "F2_MON"],
            canFollowTheory: ["A2_MON", "F2_MON"]
        },
        "L23_MON": {
            aboveTheory: ["D2_MON", "TC2_MON"],
            canFollowTheory: ["A2_MON", "F2_MON", "D2_MON", "TC2_MON"]
        },
        "L24_MON": {
            aboveTheory: ["D2_MON", "TC2_MON"],
            canFollowTheory: ["A2_MON", "F2_MON", "D2_MON", "TC2_MON"]
        },

        "L25_TUE": {
            aboveTheory: ["B2_TUE", "G2_TUE"],
            canFollowTheory: ["B2_TUE", "G2_TUE"]
        },
        "L26_TUE": {
            aboveTheory: ["B2_TUE", "G2_TUE"],
            canFollowTheory: ["B2_TUE", "G2_TUE"]
        },
        "L27_TUE": {
            aboveTheory: ["E2_TUE", "TA2_TUE"],
            canFollowTheory: ["B2_TUE", "G2_TUE", "E2_TUE", "TA2_TUE"]
        },
        "L28_TUE": {
            aboveTheory: ["E2_TUE", "TA2_TUE"],
            canFollowTheory: ["B2_TUE", "G2_TUE", "E2_TUE", "TA2_TUE"]
        },

        "L29_WED": {
            aboveTheory: ["C2_WED", "A2_WED"],
            canFollowTheory: ["C2_WED", "A2_WED"]
        },
        "L30_WED": {
            aboveTheory: ["C2_WED", "A2_WED"],
            canFollowTheory: ["C2_WED", "A2_WED"]
        },
        "L31_WED": {
            aboveTheory: ["F2_WED", "B2_WED"],
            canFollowTheory: ["C2_WED", "A2_WED", "F2_WED", "B2_WED"]
        },
        "L32_WED": {
            aboveTheory: ["F2_WED", "B2_WED"],
            canFollowTheory: ["C2_WED", "A2_WED", "F2_WED", "B2_WED"]
        },

        "L33_THU": {
            aboveTheory: ["D2_THU", "B2_THU"],
            canFollowTheory: ["D2_THU", "B2_THU"]
        },
        "L34_THU": {
            aboveTheory: ["D2_THU", "B2_THU"],
            canFollowTheory: ["D2_THU", "B2_THU"]
        },
        "L35_THU": {
            aboveTheory: ["G2_THU", "C2_THU"],
            canFollowTheory: ["D2_THU", "B2_THU", "G2_THU", "C2_THU"]
        },
        "L36_THU": {
            aboveTheory: ["G2_THU", "C2_THU"],
            canFollowTheory: ["D2_THU", "B2_THU", "G2_THU", "C2_THU"]
        },

        "L37_FRI": {
            aboveTheory: ["E2_FRI", "C2_FRI"],
            canFollowTheory: ["E2_FRI", "C2_FRI"]
        },
        "L38_FRI": {
            aboveTheory: ["E2_FRI", "C2_FRI"],
            canFollowTheory: ["E2_FRI", "C2_FRI"]
        },
        "L39_FRI": {
            aboveTheory: ["A2_FRI", "TB2_FRI"],
            canFollowTheory: ["E2_FRI", "C2_FRI", "A2_FRI", "TB2_FRI"]
        },
        "L40_FRI": {
            aboveTheory: ["A2_FRI", "TB2_FRI"],
            canFollowTheory: ["E2_FRI", "C2_FRI", "A2_FRI", "TB2_FRI"]
        }
    };


    // --- 2. Get DOM Elements ---
    const courseTypeSelect = document.getElementById('slot');
    const courseSelect = document.getElementById('course');
    const courseCodeInput = document.getElementById('course-code');
    const facultySelect = document.getElementById('faculty');
    const sessionSelect = document.getElementById('slot-session');
    const theorySlotSelect = document.getElementById('theory-slot');
    const labSlotSelect = document.getElementById('lab-slot');
    const timetableTable = document.getElementById('timetable'); // Use table element directly
    const facultyListCourseFilter = document.getElementById('courseFilter');
    const facultyListFacultyName = document.getElementById('faculty-name');
    const facultyTableBody = document.querySelector('#facultyTable tbody');
    const addFacultyBtn = document.querySelector('.btn-faculty'); // This button is now using onclick in HTML
    const addToTimetableBtn = document.getElementById('add-to-timetable-btn'); // Get the Add to Timetable button

    const resetTableBtn = document.createElement('button');
    const resetFacultyBtn = document.createElement('button');

    // --- 3. Initial Setup and Event Listeners ---
    document.addEventListener('DOMContentLoaded', () => {
        // Append reset buttons
        resetTableBtn.textContent = 'Reset Timetable';
        resetTableBtn.classList.add('reset-button');
        resetTableBtn.onclick = resetTimetable;
        // Place after the timetable table
        timetableTable.parentNode.insertBefore(resetTableBtn, timetableTable.nextSibling);

        resetFacultyBtn.textContent = 'Reset Faculty List';
        resetFacultyBtn.classList.add('reset-button');
        resetFacultyBtn.onclick = resetFacultyList;
        // Place after the faculty list container
        const facultyListDiv = document.querySelector('.faculty-list-section'); // Corrected selector
        if (facultyListDiv) {
            facultyListDiv.parentNode.insertBefore(resetFacultyBtn, facultyListDiv.nextSibling);
        }


        // Add event listeners for dynamic updates
        courseTypeSelect.addEventListener('change', updateCourseAndSlotOptions);
        courseSelect.addEventListener('change', updateFacultyAndCourseCode);
        sessionSelect.addEventListener('change', updateTheoryAndLabSlots);
        addToTimetableBtn.addEventListener('click', addToTimetable); // Event listener for Add to Timetable button

        // Initial setup
        resetFormFields(); // Clear form on load and set initial visibility
        initializeTimetableDisplay(); // Load any pre-existing timetable if stored
        populateFacultyListFilters(); // Populate faculty list course filter
    });

    // --- 4. Helper Functions for Dynamic Dropdowns ---

    /**
     * Populates a select element with options from an array of strings.
     * @param {HTMLSelectElement} selectElement The select element to populate.
     * @param {Array<string>} options An array of strings for the option values and text.
     * @param {boolean} addDefaultOption Whether to add a "-- Select X --" option.
     * @param {string} defaultText The text for the default option.
     */
    function populateDropdown(selectElement, options, addDefaultOption = true, defaultText = "-- Select --") {
        selectElement.innerHTML = ''; // Clear existing options
        if (addDefaultOption) {
            const defaultOption = document.createElement('option');
            defaultOption.value = '';
            defaultOption.textContent = defaultText;
            selectElement.appendChild(defaultOption);
        }
        options.forEach(optionText => {
            const option = document.createElement('option');
            option.value = optionText;
            option.textContent = optionText;
            selectElement.appendChild(option);
        });
    }

    /**
     * Populates a select element with course options from an array of course objects.
     * Sets the option value to the course code and text to the course name.
     * @param {HTMLSelectElement} selectElement The select element to populate.
     * @param {Array<Object>} courses An array of course objects.
     * @param {boolean} addDefaultOption Whether to add a "-- Select X --" option.
     * @param {string} defaultText The text for the default option.
     */
    function populateCourseDropdown(selectElement, courses, addDefaultOption = true, defaultText = "-- Select Course --") {
        selectElement.innerHTML = ''; // Clear existing options
        if (addDefaultOption) {
            const defaultOption = document.createElement('option');
            defaultOption.value = '';
            defaultOption.textContent = defaultText;
            selectElement.appendChild(defaultOption);
        }
        courses.forEach(course => {
            const option = document.createElement('option');
            option.value = course.code;
            option.textContent = course.name;
            selectElement.appendChild(option);
        });
    }

    /**
     * Updates the Course dropdown and shows/hides slot selectors based on Course Type.
     * (Requirement 1, 2, 9, 10, 11)
     */
    function updateCourseAndSlotOptions() {
        const selectedCourseType = courseTypeSelect.value;
        let coursesToDisplay = [];

        // Reset fields when course type changes
        populateCourseDropdown(courseSelect, [], true, "-- Select Course --");
        courseCodeInput.value = '';
        populateDropdown(facultySelect, [], true, "-- Select Faculty --");
        theorySlotSelect.value = '';
        labSlotSelect.value = '';
        sessionSelect.value = ''; // Reset session to allow re-selection

        // Show/hide slot options based on course type
        theorySlotSelect.style.display = 'none';
        theorySlotSelect.previousElementSibling.style.display = 'none'; // Label
        labSlotSelect.style.display = 'none';
        labSlotSelect.previousElementSibling.style.display = 'none'; // Label
        sessionSelect.style.display = 'block'; // Always show session select
        sessionSelect.previousElementSibling.style.display = 'block'; // Label

        if (selectedCourseType === "Theory") {
            coursesToDisplay = coursesData.Theory;
            theorySlotSelect.style.display = 'block';
            theorySlotSelect.previousElementSibling.style.display = 'block';
        } else if (selectedCourseType === "Lab") {
            coursesToDisplay = coursesData.Lab;
            labSlotSelect.style.display = 'block';
            labSlotSelect.previousElementSibling.style.display = 'block';
        } else if (selectedCourseType === "Theory+Lab") {
            coursesToDisplay = coursesData["Theory+Lab"];
            theorySlotSelect.style.display = 'block';
            theorySlotSelect.previousElementSibling.style.display = 'block';
            labSlotSelect.style.display = 'block';
            labSlotSelect.previousElementSibling.style.display = 'block';
        } else {
            // If no course type or default selected, ensure slots are hidden
            populateDropdown(theorySlotSelect, [], true, "-- Select Theory Slot --");
            populateDropdown(labSlotSelect, [], true, "-- Select Lab Slot --");
            sessionSelect.style.display = 'none'; // Hide session if no course type selected
            sessionSelect.previousElementSibling.style.display = 'none'; // Label
        }

        populateCourseDropdown(courseSelect, coursesToDisplay);
        updateTheoryAndLabSlots(); // Update slot options based on potentially changed session/type
    }

    /**
     * Updates the Course Code and Faculty dropdown based on the selected course.
     * (Requirement 1, 2)
     */
    function updateFacultyAndCourseCode() {
        const selectedCourseCode = courseSelect.value;
        courseCodeInput.value = selectedCourseCode; // Set course code

        const selectedCourseType = courseTypeSelect.value;
        let courseFaculties = [];

        if (selectedCourseCode) {
            let courseFound = null;
            if (selectedCourseType === "Theory" && coursesData.Theory) {
                courseFound = coursesData.Theory.find(c => c.code === selectedCourseCode);
            } else if (selectedCourseType === "Lab" && coursesData.Lab) {
                courseFound = coursesData.Lab.find(c => c.code === selectedCourseCode);
            } else if (selectedCourseType === "Theory+Lab" && coursesData["Theory+Lab"]) {
                courseFound = coursesData["Theory+Lab"].find(c => c.code === selectedCourseCode);
            }

            if (courseFound) {
                courseFaculties = courseFound.faculty;
            }
        }
        populateDropdown(facultySelect, courseFaculties, true, "-- Select Faculty --");
    }

    /**
     * Filters Theory and Lab slots based on the selected session (Morning/Evening).
     * (Requirement 3, 4)
     */
    function updateTheoryAndLabSlots() {
        const selectedSession = sessionSelect.value;
        const selectedCourseType = courseTypeSelect.value;

        let availableTheorySlots = [];
        let availableLabSlots = [];

        // Filter theory slots
        if (selectedCourseType === "Theory" || selectedCourseType === "Theory+Lab") {
            for (const slotKey in allTheorySlots) {
                if (allTheorySlots.hasOwnProperty(slotKey)) {
                    if (selectedSession === "" || allTheorySlots[slotKey].session === selectedSession.replace(" slot", "")) {
                        availableTheorySlots.push(slotKey);
                    }
                }
            }
        }

        // Filter lab slots
        if (selectedCourseType === "Lab" || selectedCourseType === "Theory+Lab") {
            for (const slotKey in allLabSlots) {
                if (allLabSlots.hasOwnProperty(slotKey)) {
                    if (selectedSession === "" || allLabSlots[slotKey].session === selectedSession.replace(" slot", "")) {
                        availableLabSlots.push(slotKey);
                    }
                }
            }
        }

        populateDropdown(theorySlotSelect, availableTheorySlots, true, "-- Select Theory Slot --");
        populateDropdown(labSlotSelect, availableLabSlots, true, "-- Select Lab Slot --");
    }

    /**
     * Handles the "Add to Timetable" button click.
     * @param {Event} event The form submission event.
     */
    function addToTimetable(event) {
        event.preventDefault(); // Prevent form from submitting and reloading the page

        const courseType = courseTypeSelect.value;
        const courseCode = courseSelect.value;
        const courseName = courseSelect.options[courseSelect.selectedIndex].textContent; // Get the visible text
        const faculty = facultySelect.value;
        const theorySlot = theorySlotSelect.value;
        const labSlot = labSlotSelect.value;

        // --- Validation (Requirement 6) ---
        let requiredFieldsFilled = true;
        let selectedTheoryHtmlCells = []; // Stores theory-specific HTML cell IDs
        let selectedLabHtmlCells = [];    // Stores lab-specific HTML cell IDs
        let allCellsToCheck = [];         // All cells involved for conflict detection

        if (!courseType || !courseCode || !faculty) {
            requiredFieldsFilled = false;
        } else if (courseType === "Theory" && !theorySlot) {
            requiredFieldsFilled = false;
        } else if (courseType === "Lab" && !labSlot) {
            requiredFieldsFilled = false;
        } else if (courseType === "Theory+Lab" && (!theorySlot || !labSlot)) {
            requiredFieldsFilled = false;
        }

        if (!requiredFieldsFilled) {
            alert("Please fill all fields!");
            return;
        }

        // Determine actual HTML cell IDs to occupy and to check for conflicts
        if (courseType === "Theory" && theorySlot && allTheorySlots.hasOwnProperty(theorySlot)) {
            selectedTheoryHtmlCells = allTheorySlots[theorySlot].cells;
            allCellsToCheck = selectedTheoryHtmlCells;
        } else if (courseType === "Lab" && labSlot && allLabSlots.hasOwnProperty(labSlot)) {
            selectedLabHtmlCells = allLabSlots[labSlot].cells;
            allCellsToCheck = selectedLabHtmlCells;
        } else if (courseType === "Theory+Lab" && theorySlot && labSlot && allTheorySlots.hasOwnProperty(theorySlot) && allLabSlots.hasOwnProperty(labSlot)) {
            selectedTheoryHtmlCells = allTheorySlots[theorySlot].cells;
            selectedLabHtmlCells = allLabSlots[labSlot].cells;
            allCellsToCheck = selectedTheoryHtmlCells.concat(selectedLabHtmlCells); // All cells to check for conflicts
        } else {
            alert("Invalid slot selection or data missing for selected slots.");
            return;
        }

        // --- Conflict Detection (Requirements 12, 13, 14, 15) ---
        for (const cellId of allCellsToCheck) { // Check all involved cells
            // Direct overlap (Requirement 12)
            if (occupiedSlots.hasOwnProperty(cellId)) {
                alert(`Slot ${cellId} is occupied by another course (${occupiedSlots[cellId].courseName}).`);
                return; // Block action
            }

            // Theory-Lab Conflicts (Requirements 13, 14) - Inter-course conflicts
            // If we are adding a Theory course, check if it conflicts with an existing Lab below
            if (courseType === "Theory" || (courseType === "Theory+Lab" && selectedTheoryHtmlCells.includes(cellId))) {
                if (slotRelationships.hasOwnProperty(cellId) && slotRelationships[cellId].belowLab) {
                    for (const belowLabCellId of slotRelationships[cellId].belowLab) {
                        // Check if the below lab cell is occupied by ANY lab course (not just Theory+Lab's own lab part)
                        if (occupiedSlots.hasOwnProperty(belowLabCellId) && occupiedSlots[belowLabCellId].role === "Lab") {
                            alert(`Conflict: The chosen Theory slot (${theorySlot}) clashes with an occupied Lab course (${occupiedSlots[belowLabCellId].courseName} in ${belowLabCellId}).`);
                            return; // Block action
                        }
                    }
                }
            }
            // If we are adding a Lab course, check if it conflicts with an existing Theory above
            if (courseType === "Lab" || (courseType === "Theory+Lab" && selectedLabHtmlCells.includes(cellId))) {
                if (slotRelationships.hasOwnProperty(cellId) && slotRelationships[cellId].aboveTheory) {
                    for (const aboveTheoryCellId of slotRelationships[cellId].aboveTheory) {
                        // Check if the above theory cell is occupied by ANY theory course (not just Theory+Lab's own theory part)
                        if (occupiedSlots.hasOwnProperty(aboveTheoryCellId) && occupiedSlots[aboveTheoryCellId].role === "Theory") {
                            alert(`Conflict: The chosen Lab slot (${labSlot}) clashes with an occupied Theory course (${occupiedSlots[aboveTheoryCellId].courseName} in ${aboveTheoryCellId}).`);
                            return; // Block action
                        }
                    }
                }
            }
        }

        // Theory+Lab internal conflict (Requirement 15) - Enhanced Check
        if (courseType === "Theory+Lab") {
            const theorySession = allTheorySlots[theorySlot].session;
            const labSession = allLabSlots[labSlot].session;

            const theoryCells = allTheorySlots[theorySlot].cells;
            const labCells = allLabSlots[labSlot].cells;

            // Extract day from the first cell of each slot (assuming multi-day slots share the same daily pattern)
            const theoryDay = theoryCells[0] ? theoryCells[0].split('_')[1] : '';
            const labDay = labCells[0] ? labCells[0].split('_')[1] : '';

            // Check 1: Morning/Evening session mismatch on the same day
            if (theoryDay === labDay) {
                if (theorySession === "Morning" && labSession === "Evening") {
                    alert(`Conflict (Theory+Lab): A Morning Theory slot (${theorySlot}) cannot be paired with an Evening Lab slot (${labSlot}) on the same day.`);
                    return;
                }
                if (theorySession === "Evening" && labSession === "Morning") {
                    alert(`Conflict (Theory+Lab): An Evening Theory slot (${theorySlot}) cannot be paired with a Morning Lab slot (${labSlot}) on the same day.`);
                    return;
                }
            }

            // --- NEW/MODIFIED LOGIC FOR DIRECT OVERLAP WITHIN THEORY+LAB ---
            // Check for direct temporal overlap between selected theory and lab cells of the same course.
            // This covers cases like A1_MON (Theory) and L1_MON (Lab) where they start at the same time.
            let temporalOverlapFound = false;
            // Only check for overlap if theory and lab are on the same day
            if (theoryDay === labDay) {
                for (const tCellId of theoryCells) {
                    // Ensure tCellId is valid and has defined relationships
                    if (slotRelationships.hasOwnProperty(tCellId) && slotRelationships[tCellId].belowLab) {
                        for (const lCellId of labCells) {
                            // Check if this theory cell's 'belowLab' relationships include any of the selected lab cells
                            if (slotRelationships[tCellId].belowLab.includes(lCellId)) {
                                temporalOverlapFound = true;
                                break; // Found an overlap, no need to check further
                            }
                        }
                    }
                    if (temporalOverlapFound) break; // Found an overlap for the current theory cell, exit loop
                }
            }

            if (temporalOverlapFound) {
                alert(`Conflict (Theory+Lab): The chosen Theory slot (${theorySlot}) and Lab slot (${labSlot}) on ${theoryDay} directly overlap. Please choose different slots to avoid visual conflicts.`);
                return; // Block the action
            }
            // --- END NEW/MODIFIED LOGIC ---


            // Check 2: Relative temporal order on the same day using slotRelationships
            // Ensure that the chosen theory slot logically precedes the chosen lab slot
            if (theoryDay === labDay) {
                let isValidSequence = false;
                // Iterate through each specific theory cell for the chosen theory slot
                for (const tCellId of theoryCells) {
                    if (slotRelationships.hasOwnProperty(tCellId) && slotRelationships[tCellId].canPrecedeLab) {
                        // Check if *any* of the selected lab cells are in the `canPrecedeLab` list for this specific theory cell
                        for (const lCellId of labCells) {
                            if (slotRelationships[tCellId].canPrecedeLab.includes(lCellId)) {
                                isValidSequence = true;
                                break; // Found a valid sequence for at least one pair of cells on the same day
                            }
                        }
                    }
                    if (isValidSequence) break;
                }

                if (!isValidSequence) {
                    alert(`Conflict (Theory+Lab): The chosen Theory slot (${theorySlot}) is not logically before the chosen Lab slot (${labSlot}) on ${theoryDay}. Please select slots in a valid temporal sequence.`);
                    return; // Block the action
                }
            }
        }


        // --- Add to Timetable (Requirement 5, 7, 8) ---
        const courseDetails = {
            courseName: courseName,
            faculty: faculty,
            courseCode: courseCode,
            type: courseType, // Store the overall course type
            theorySlot: theorySlot, // Store original selected slot names for reference
            labSlot: labSlot
        };

        // Assign content to THEORY cells (if applicable)
        if (selectedTheoryHtmlCells.length > 0) {
            const theoryContent = `<div>${courseName}</div><div>${faculty}</div><div>(${courseCode})</div>`;
            selectedTheoryHtmlCells.forEach(cellId => {
                const cell = document.getElementById(cellId);
                if (cell) {
                    cell.innerHTML = theoryContent;
                    cell.classList.add('occupied-slot');
                    occupiedSlots[cellId] = { ...courseDetails, role: "Theory" }; // Mark as occupied, add specific role
                } else {
                    console.warn(`Theory cell with ID ${cellId} not found in HTML.`);
                }
            });
        }

        // Assign content to LAB cells (if applicable)
        if (selectedLabHtmlCells.length > 0) {
            const labContent = `<div>${courseName}</div><div>${faculty}</div><div>(${courseCode})</div>`;
            selectedLabHtmlCells.forEach(cellId => {
                const cell = document.getElementById(cellId);
                if (cell) {
                    cell.innerHTML = labContent;
                    cell.classList.add('occupied-slot');
                    occupiedSlots[cellId] = { ...courseDetails, role: "Lab" }; // Mark as occupied, add specific role
                } else {
                    console.warn(`Lab cell with ID ${cellId} not found in HTML.`);
                }
            });
        }
    fetch('http://localhost:3000/add-timetable', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    },
    body: JSON.stringify({
        course_id: 1,   // temporary
        faculty_id: 1,  // temporary
        slot_id: 1,     // temporary
        day: "MON"      // temporary
    })
})
.then(res => res.text())
.then(data => console.log("Server:", data))
.catch(err => console.error(err));
        alert("Course added to timetable successfully!");
        resetFormFields();
    }

    /**
     * Initializes the timetable display (e.g., from saved data)
     */
    function initializeTimetableDisplay() {
        const table = document.getElementById('timetable');
        if (!table) return;

        const rows = table.rows;
        // Iterate through rows starting from the content rows (after headers)
        // Row index 0 and 1 are headers. Content starts from row 2 (MON).
        const startRowIndex = 2;
        const days = ["MON", "TUE", "WED", "THU", "FRI"];

        // This map ensures that we assign the correct ID to the correct cell position
        // based on the visual layout of your timetable, taking into account merged cells (like Lunch)
        const cellOrderMap = {
            "MON_THEORY": ["A1", "F1", "D1", "TC1", null, "A2", "F2", "D2", "TC2"], // null for lunch
            "MON_LAB": ["L1", "L2", "L3", "L4", null, "L21", "L22", "L23", "L24"],
            "TUE_THEORY": ["B1", "G1", "E1", "TA1", null, "B2", "G2", "E2", "TA2"],
            "TUE_LAB": ["L5", "L6", "L7", "L8", null, "L25", "L26", "L27", "L28"],
            "WED_THEORY": ["C1", "A1", "F1", "B1", null, "C2", "A2", "F2", "B2"],
            "WED_LAB": ["L9", "L10", "L11", "L12", null, "L29", "L30", "L31", "L32"],
            "THU_THEORY": ["D1", "B1", "G1", "C1", null, "D2", "B2", "G2", "C2"],
            "THU_LAB": ["L13", "L14", "L15", "L16", null, "L33", "L34", "L35", "L36"],
            "FRI_THEORY": ["E1", "C1", "A1", "TB1", null, "E2", "C2", "A2", "TB2"],
            "FRI_LAB": ["L17", "L18", "L19", "L20", null, "L37", "L38", "L39", "L40"]
        };


        for (let i = startRowIndex; i < rows.length; i++) {
            const row = rows[i];
            const cells = row.cells;
            const currentDayIndex = Math.floor((i - startRowIndex) / 2);
            const currentDay = days[currentDayIndex];
            const isTheoryRow = (i - startRowIndex) % 2 === 0; // True for MON Theory, TUE Theory etc.

            let slotMapKey = `${currentDay}_${isTheoryRow ? "THEORY" : "LAB"}`;
            let expectedSlotsInRow = cellOrderMap[slotMapKey];
            if (!expectedSlotsInRow) {
                console.warn(`No slot map found for ${slotMapKey}. Skipping row.`);
                continue;
            }

            let cellContentIndex = 0; // To keep track of which slot name from expectedSlotsInRow to use
            for (let j = 0; j < cells.length; j++) {
                const cell = cells[j];

                // Skip the first cell of a theory row (day header)
                if (j === 0 && isTheoryRow) {
                    continue;
                }

                // If it's the lunch cell, skip it. Its content and ID are static.
                if (cell.classList.contains('lunch-cell')) {
                    // If the lunch cell spans multiple columns, ensure we account for those too.
                    // For this example, assume it spans just one "slot" visually for our mapping.
                    // Advance the cellContentIndex past the null placeholder for lunch in our map
                    if (cellContentIndex < expectedSlotsInRow.length && expectedSlotsInRow[cellContentIndex] === null) {
                        cellContentIndex++;
                    }
                    continue;
                }

                // Assign new ID if it's a regular data cell (not the day header or lunch)
                if (expectedSlotsInRow[cellContentIndex] !== undefined && expectedSlotsInRow[cellContentIndex] !== null) {
                    const originalSlotName = expectedSlotsInRow[cellContentIndex];
                    const newId = `${originalSlotName}_${currentDay}`;
                    cell.id = newId;

                    // Only set innerHTML if it's currently empty, to avoid overwriting existing data
                    // Check if it's already an occupied slot by class or if it contains multiple <div> (indicating existing course info)
                    if (!cell.classList.contains('occupied-slot') && cell.querySelectorAll('div').length <= 1) {
                        cell.innerHTML = `<div>${originalSlotName}</div>`; // Wrap for easier content replacement
                    }
                }
                cellContentIndex++; // Move to the next expected slot in the map
            }
        }
        console.log("Timetable cells updated with unique IDs and initial content on load.");
    }


    /**
     * Resets all fields in the course form.
     */
    function resetFormFields() {
        courseTypeSelect.value = '';
        courseSelect.innerHTML = '<option value="">-- Select Course --</option>';
        courseCodeInput.value = '';
        facultySelect.innerHTML = '<option value="">-- Select Faculty --</option>';
        sessionSelect.value = '';
        theorySlotSelect.innerHTML = '<option value="">-- Select Theory Slot --</option>';
        labSlotSelect.innerHTML = '<option value="">-- Select Lab Slot --</option>';

        // Hide slot selectors initially
        theorySlotSelect.style.display = 'none';
        theorySlotSelect.previousElementSibling.style.display = 'none'; // Label
        labSlotSelect.style.display = 'none';
        labSlotSelect.previousElementSibling.style.display = 'none'; // Label
        sessionSelect.style.display = 'none'; // Hide session on initial load/reset
        sessionSelect.previousElementSibling.style.display = 'none'; // Label
    }

    /**
     * Resets the entire timetable.
     * (Requirement 16)
     */
    function resetTimetable() {
        if (!confirm("Are you sure you want to clear the entire timetable? This action cannot be undone.")) {
            return;
        }

        // Get all cells that were potentially occupied or have an ID
        const allCells = document.querySelectorAll('#timetable td[id]');

        allCells.forEach(cell => {
            const cellId = cell.id;
            // Logic to extract original slot name from ID
            // Example: "A1_MON" -> "A1", "L1_MON" -> "L1" (or "L1-L2" if it was a merged L-slot)
            let originalSlotName = '';
            if (cellId.startsWith('L') && (cellId.includes('_MON') || cellId.includes('_TUE') || cellId.includes('_WED') || cellId.includes('_THU') || cellId.includes('_FRI'))) {
                // Find the lab slot key from allLabSlots that contains this cellId
                for (const key in allLabSlots) {
                    if (allLabSlots[key].cells.includes(cellId)) {
                        originalSlotName = key;
                        break;
                    }
                }
            } else if (cellId.match(/^[A-Z]+\d+_[A-Z]{3}$/)) {
                originalSlotName = cellId.split('_')[0];
            }

            if (originalSlotName) {
                cell.innerHTML = `<div>${originalSlotName}</div>`; // Reset to the original slot name
            } else {
                // Fallback for cells that might not match the pattern, or if their innerHTML should be empty
                cell.innerHTML = '';
            }
            cell.classList.remove('occupied-slot');
        });

        // Clear the tracking object by re-initializing it
        for (const key in occupiedSlots) {
            if (occupiedSlots.hasOwnProperty(key)) {
                delete occupiedSlots[key];
            }
        }
        alert("Timetable has been reset!");
    }

    // --- 6. Faculty List Management ---

    /**
     * Populates the Course dropdown in the Faculty List section on load.
     */
    function populateFacultyListFilters() {
        let allCourses = [];
        // Combine courses from all types for the faculty filter dropdown
        Object.values(coursesData).forEach(typeCourses => {
            typeCourses.forEach(course => {
                if (!allCourses.some(c => c.code === course.code)) { // Avoid duplicates by course code
                    allCourses.push({ code: course.code, name: course.name }); // Use code as value, name as text
                }
            });
        });
        populateCourseDropdown(facultyListCourseFilter, allCourses, true, "-- Select Subject --");

        // Add event listener for faculty list course filter
        facultyListCourseFilter.addEventListener('change', updateFacultyListFacultyName);
    }

    /**
     * Updates the Faculty Name dropdown in the Faculty List section based on selected course.
     */
    function updateFacultyListFacultyName() {
        const selectedCourseCode = facultyListCourseFilter.value;
        let availableFaculties = [];

        if (selectedCourseCode) {
            // Find all faculty who teach this course
            for (const facultyName in facultyData) {
                if (facultyData.hasOwnProperty(facultyName) && facultyData[facultyName].includes(selectedCourseCode)) {
                    availableFaculties.push(facultyName);
                }
            }
        }
        populateDropdown(facultyListFacultyName, availableFaculties, true, "-- Select Faculty --");
    }

    let facultyCounter = 0; // To assign unique IDs to faculty rows

    /**
     * Adds a selected faculty to the Faculty List table.
     */
    function addFaculty() {
        const selectedCourseCode = facultyListCourseFilter.value;
        const selectedCourseName = facultyListCourseFilter.options[facultyListCourseFilter.selectedIndex].textContent;
        const selectedFacultyName = facultyListFacultyName.value;

        if (!selectedCourseCode || !selectedFacultyName || selectedCourseName === "-- Select Subject --" || selectedFacultyName === "-- Select Faculty --") {
            alert("Please select both a Course and a Faculty Name to add to the list.");
            return;
        }

        // Check for duplicate entry (same faculty, same course)
        const existingRows = facultyTableBody.rows;
        for (let i = 0; i < existingRows.length; i++) {
            const row = existingRows[i];
            const existingFaculty = row.cells[1].textContent;
            const existingCourse = row.cells[2].textContent;
            if (existingFaculty === selectedFacultyName && existingCourse === selectedCourseName) {
                alert(`Faculty "${selectedFacultyName}" is already listed for "${selectedCourseName}".`);
                return;
            }
        }

        facultyCounter++;
        const row = facultyTableBody.insertRow();
        row.innerHTML = `
            <td>${facultyCounter}</td>
            <td>${selectedFacultyName}</td>
            <td>${selectedCourseName}</td>
        `;

        // Clear dropdowns after adding
        facultyListCourseFilter.value = '';
        populateDropdown(facultyListFacultyName, [], true, "-- Select Faculty --"); // Clear faculty name dropdown
    }

    /**
     * Resets the Faculty List table.
     * (Requirement 16)
     */
    function resetFacultyList() {
        if (!confirm("Are you sure you want to clear the Faculty List? This action cannot be undone.")) {
            return;
        }
        facultyTableBody.innerHTML = ''; // Clear all rows
        facultyCounter = 0; // Reset counter
        facultyListCourseFilter.value = '';
        populateDropdown(facultyListFacultyName, [], true, "-- Select Faculty --");
        alert("Faculty List has been reset!");
    }