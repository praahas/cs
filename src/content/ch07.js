module.exports={n:7,slug:'algorithm-design-and-problem-solving',title:'Algorithm design and problem solving',tag:'Plan the steps before you write the code.',
hook:['Write instructions for drawing a house','Swap with a partner who must follow them exactly, with no extra thinking. What did you leave out?','Unplugged start, 6 minutes. Every gap in the drawing is a missing or ambiguous step.'],
obj:['Describe the stages of the program development life cycle','Decompose a problem and draw structure diagrams','Design solutions with flowcharts and pseudocode','Use linear search, bubble sort, totalling, counting, maximum, minimum and average','Choose validation checks, verification checks and test data','Complete trace tables, state an algorithm’s purpose and correct errors'],
sections:[
{id:'7.1–7.3',title:'From problem to plan',w:[['structure','Build a structure diagram','Put each task under the right parent for a library app.']],blocks:[
{t:'flow',title:'Program development life cycle',items:[['Analysis','Understand the problem: abstraction, decomposition and requirements.'],['Design','Plan with structure diagrams, flowcharts and pseudocode.'],['Coding','Write the program and test each part as you go (iterative testing).'],['Testing','Test the whole program with suitable test data.']],note:'Abstraction means keeping only the details that matter. The earlier Algorithm Workshop pages teach it with a map activity.'},
{t:'cards',title:'Decomposition: what to look for',items:[['Inputs','The data the system needs from the user or a device.'],['Processes','What is done with the data.'],['Outputs','What the system shows or produces.'],['Storage','The data that must be kept for later.']],note:'The coursebook names inputs, processes and outputs. The syllabus adds storage.'},
{t:'pic',title:'A structure diagram shows the parts',svg:'structure',points:['The whole system is the top box.','Each level breaks a part into smaller sub-systems.','Stop when each box is small enough to write as one short algorithm.'],note:'Different valid diagrams are possible. Ask learners to defend theirs.'},
{t:'pic',title:'Flowchart symbols',svg:'symbols',points:['Terminator: start or stop.','Input or output: a parallelogram.','Process: a rectangle.','Decision: a diamond with two labelled exits, yes and no.','Flow lines with arrows join the shapes.'],note:'Most lost marks: missing arrows and decision exits without yes and no labels.'},
{t:'pic',title:'Reading a flowchart: a password check',svg:'flowchart',points:['Follow the arrows from Start.','The decision asks: is the length at least 8?','No goes back to the input, which makes a loop.','Yes leads to the output and then Stop.']}]},
{id:'7.4–7.5',title:'Pseudocode',blocks:[
{t:'code',title:'Pseudocode you will see in the exam',code:`DECLARE Mark : INTEGER
OUTPUT "Enter a mark"
INPUT Mark
IF Mark >= 50
  THEN
    OUTPUT "Pass"
  ELSE
    OUTPUT "Try again"
ENDIF`,run:{in:['64'],out:['Enter a mark','Pass']},points:['Keywords are in capital letters.','← stores a value, = compares two values.','Indent the code inside each structure.','Write logic, not sentences: “loop ten times” is not pseudocode.'],note:'For 2026 to 2028, answers written in program code earn no marks in Paper 2 unless it is the final 15-mark scenario question. Learners must be fluent in Cambridge pseudocode.'}]},
{id:'7.6',title:'Testing',w:[['testdata','Sort the test data','For a rule that accepts whole numbers from 1 to 50, choose the type of each value.']],blocks:[
{t:'table',title:'Four types of test data',head:['Type','Meaning','Example for ages 11 to 18'],rows:[['Normal','Should be accepted','14'],['Abnormal','Should be rejected','−3 or "ten"'],['Extreme','Largest and smallest values accepted','11 and 18'],['Boundary','Each limit with the nearest rejected value','10 and 11, 18 and 19']],note:'Extreme values are always accepted. Boundary data comes in pairs: one accepted and one rejected.'}]},
{id:'7.7',title:'Standard algorithms',w:[['sortsearch','Search and sort, one step at a time','Step through linear search and bubble sort. Predict each move before you click.']],blocks:[
{t:'code',title:'Totalling and counting',code:`Total ← 0
Count ← 0
FOR Index ← 1 TO 5
  INPUT Number
  Total ← Total + Number
  IF Number > 10
    THEN
      Count ← Count + 1
  ENDIF
NEXT Index
OUTPUT "Total ", Total
OUTPUT "Above 10: ", Count`,run:{in:['4','12','9','30','10'],out:['Total 65','Above 10: 2']},points:['Totalling adds each value to a running total.','Counting adds 1 each time something happens.','Set both to 0 before the loop.'],note:'Test input: 4, 12, 9, 30, 10. Output: 65 and 2.'},
{t:'code',title:'Maximum, minimum and average',code:`DECLARE Marks : ARRAY[1:5] OF INTEGER
Total ← 0
FOR Index ← 1 TO 5
  INPUT Marks[Index]
NEXT Index
Max ← Marks[1]
Min ← Marks[1]
FOR Index ← 1 TO 5
  Total ← Total + Marks[Index]
  IF Marks[Index] > Max
    THEN Max ← Marks[Index]
  ENDIF
  IF Marks[Index] < Min
    THEN Min ← Marks[Index]
  ENDIF
NEXT Index
OUTPUT Max, " ", Min, " ", Total / 5`,run:{in:['40','75','62','18','55'],out:['75 18 50']},points:['Start Max and Min with the first value. It works for any data.','Or start Max very low and Min very high.','Average = total ÷ count.'],note:'Starting Max at 0 fails if every value is negative. Good debugging discussion.'},
{t:'code',title:'Linear search',code:`Names ← ["Asha", "Ben", "Chen", "Dina"]
INPUT Target
Found ← FALSE
Index ← 1
WHILE Found = FALSE AND Index <= 4 DO
  IF Names[Index] = Target
    THEN
      Found ← TRUE
      OUTPUT "Found at ", Index
    ELSE
      Index ← Index + 1
  ENDIF
ENDWHILE
IF Found = FALSE
  THEN OUTPUT "Not found"
ENDIF`,run:{in:['Chen'],out:['Found at 3']},points:['Check each item in order from the first.','Stop when it is found or the list ends.','Works on any list. It does not need to be sorted.'],note:'The first line is a short way to fill the array. In an exam, assign each element or read it with a loop.'},
{t:'table',title:'Bubble sort: first pass on 7 3 9 2',head:['Compare','Action','List after'],rows:[['7 and 3','Swap','3 7 9 2'],['7 and 9','No swap','3 7 9 2'],['9 and 2','Swap','3 7 2 9']],note:'After pass 1 the largest value is in place. Ask how many more passes: 3 2 7 9 is not reached until pass 2, 2 3 7 9 after pass 3.'},
{t:'code',title:'Bubble sort',code:`Data ← [7, 3, 9, 2]
Last ← 4
REPEAT
  Swapped ← FALSE
  FOR Index ← 1 TO Last - 1
    IF Data[Index] > Data[Index + 1]
      THEN
        Temp ← Data[Index]
        Data[Index] ← Data[Index + 1]
        Data[Index + 1] ← Temp
        Swapped ← TRUE
    ENDIF
  NEXT Index
  Last ← Last - 1
UNTIL Swapped = FALSE OR Last = 1
OUTPUT Data[1], Data[2], Data[3], Data[4]`,run:{in:[],out:['2379']},points:['Compare neighbours and swap them if they are in the wrong order.','Temp stops a value being overwritten.','No swaps in a pass means the list is sorted.','The loop ends at Last − 1 so that Index + 1 stays inside the array.'],note:'The listings on pages 162 and 163 of the coursebook run the inner loop one place too far and version 2 tests Changes = FALSE. Use this version instead.'}]},
{id:'7.7',title:'Validation and verification',w:[['validate','Validation workbench','Type data and see which checks accept it.']],blocks:[
{t:'table',title:'Validation: is the data reasonable?',head:['Check','Question it asks','Example'],rows:[['Range','Is it between the limits?','A mark from 0 to 100'],['Length','Does it have the right number of characters?','A password of 8 or more'],['Type','Is it the right data type?','Age is an integer'],['Presence','Has anything been entered?','Name is not empty'],['Format','Does it match the pattern?','DD/MM/YYYY'],['Check digit','Does the calculated digit match?','A barcode']]},
{t:'code',title:'A range check that keeps asking',code:`REPEAT
  OUTPUT "Enter a mark from 0 to 100"
  INPUT Mark
UNTIL Mark >= 0 AND Mark <= 100
OUTPUT "Accepted"`,run:{in:['120','-5','88'],out:['Enter a mark from 0 to 100','Enter a mark from 0 to 100','Enter a mark from 0 to 100','Accepted']},points:['REPEAT suits validation: the question is asked at least once.','A WHILE loop could show an error message each time.','Validation cannot tell whether the data is true.'],note:'Test input: 120, −5, 88.'},
{t:'vs',title:'Verification: was it copied correctly?',a:['Visual check',['The user looks at the data on the screen','Compares it with the original','Confirms or corrects it']],b:['Double entry check',['The data is entered twice','The computer compares the two entries','If they differ, it must be entered again']],note:'The 2026 to 2028 syllabus expects learners to write algorithms for both checks.'}]},
{id:'7.8–7.10',title:'Trace tables and errors',w:[['runner7','Trace it','Run or step through pseudocode. The trace table fills itself in, so predict each row first.']],blocks:[
{t:'code',title:'What does this algorithm do?',code:`INPUT Number
Result ← 1
WHILE Number > 1 DO
  Result ← Result * Number
  Number ← Number - 1
ENDWHILE
OUTPUT Result`,run:{in:['4'],out:['24']},points:['Trace it with the input 4.','Write a new value only when a variable changes.','Then state the purpose in one sentence.'],note:'It calculates the factorial. Purpose answers need the overall result, not a line-by-line description.'},
{t:'table',title:'The completed trace table for input 4',head:['Number','Result','Number > 1','OUTPUT'],rows:[['4','1','TRUE',''],['3','4','TRUE',''],['2','12','TRUE',''],['1','24','FALSE','24']],note:'Purpose: to multiply together all the whole numbers from 1 to the number entered.'},
{t:'worked',title:'Find and fix three errors',q:`This algorithm should output the total of 5 numbers.
01 Total ← 1
02 FOR Count ← 1 TO 4
03   INPUT Number
04   Total ← Number
05 NEXT Count
06 OUTPUT Total`,steps:['Line 01: the total must start at 0. Total ← 0','Line 02: the loop runs only 4 times. FOR Count ← 1 TO 5','Line 04: the total is overwritten. Total ← Total + Number'],ans:'Give the line number, the error and the corrected line.'},
{t:'try',title:'Algorithms',qs:[['How many comparisons are made in the first pass of a bubble sort on 8 items?','7'],['Give boundary data for a value that must be from 1 to 12.','0 and 1, or 12 and 13'],['Which check makes sure that a field is not empty?','Presence check'],['What does a linear search do when the item is missing?','It checks every item, then reports that it was not found.']]}]},
{id:'Extension',title:'Time and space complexity',ext:'This section goes beyond the 0478 syllabus and will not be tested in the exam. It helps you explain why one algorithm is more efficient than another.',blocks:[
{t:'vs',title:'Two questions about every algorithm',a:['Time complexity',['How do the steps grow as the list gets longer?','Count steps, not seconds, because seconds depend on the computer','The length of the list is called n','Linear search: up to n checks']],b:['Space complexity',['How does the extra memory grow as the list gets longer?','Do not count the list you were given','Bubble sort: one spare box, called Temp, for any n','Making a sorted copy: n extra boxes']],note:'Extension, beyond the 0478 syllabus. Open the Time and Space Complexity lesson on the website and use the search on the Start tab as a demonstration.'},
{t:'code',title:'A loop inside a loop multiplies the steps',code:`INPUT N
Steps ← 0
FOR Row ← 1 TO N
  FOR Col ← 1 TO N
    Steps ← Steps + 1
  NEXT Col
NEXT Row
OUTPUT N, " items: ", Steps, " steps"`,run:{in:['8'],out:['8 items: 64 steps']},points:['One loop: n steps.','A loop inside a loop: n × n steps.','Double n from 8 to 16, and the steps go from 64 to 256.','Loops one after another only add.'],note:'Ask learners to predict the result for n = 16 before you run it on the website playground.'},
{t:'table',title:'What happens when the list gets longer?',head:['Items, n','Halving, log n','One loop, n','Loop in a loop, n × n'],rows:[['10','about 4','10','100'],['100','about 7','100','10 000'],['1000','about 10','1000','1 000 000'],['1 000 000','about 20','1 000 000','1 000 000 000 000']],note:'At a thousand million steps each second, the last cell takes about 17 minutes. One million steps takes about a thousandth of a second.'},
{t:'cards',title:'Three symbols for growth',items:[['O, Big-O: the ceiling','The steps grow no faster than this. Usually quoted for the worst case.'],['Ω, Omega: the floor','The steps grow at least this fast. Usually linked to the best case.'],['Θ, Theta: both','The ceiling and the floor are the same. Selection sort is Θ(n²).']],note:'Strictly, O and Ω are bounds on how a function grows, while best and worst case are separate ideas. Linking them is the usual classroom simplification.'},
{t:'table',title:'Searches and sorts compared',head:['Algorithm','Worst case','Best case','Extra memory'],rows:[['Linear search','O(n)','Ω(1)','O(1)'],['Binary search','O(log n)','Ω(1)','O(1)'],['Bubble sort','O(n²)','Ω(n)','O(1)'],['Insertion sort','O(n²)','Ω(n)','O(1)'],['Selection sort','O(n²)','Ω(n²)','O(1)']],note:'Only linear search and bubble sort are in the 0478 syllabus. Bubble sort has a best case of n only if it stops after a pass with no swaps. Binary search needs a sorted list.'},
{t:'worked',title:'Work it out: bubble sort',q:'Find the worst-case time complexity and the space complexity of a bubble sort on n items.',steps:['Basic step: one comparison of two neighbours.','The first pass makes n − 1 comparisons, the next n − 2, and so on down to 1.','The total is n(n − 1) ÷ 2. For 8 items that is 28.','Keep the part that grows fastest and drop the ÷ 2: n².','Extra memory: a few variables such as Temp, however long the list is.'],ans:'Time O(n²), space O(1)',note:'The website lesson shows the same working for all six algorithms, and line by line in C.'},
{t:'try',title:'Complexity',qs:[['A linear search checks 500 items. What is the largest number of checks?','500'],['A list doubles in length. What happens to the steps of an O(n²) sort?','They become about 4 times as many.'],['Why does binary search not work on a shuffled list?','It throws away half the list each time, which is only safe if the list is in order.'],['An algorithm copies the whole list. What is its space complexity?','O(n), one extra box for every item']]},
{t:'links',title:'Explore the full lesson',items:[['complexities/index.html#loops','Loops','Count the steps of one loop, a loop in a loop, and a halving loop.'],['complexities/index.html#sorting','Sorting race','Race bubble, selection and insertion sort on the same list.'],['complexities/index.html#searching','Searching race','Compare linear, binary and jump search.'],['complexities/index.html#growth','How steps grow','See the time needed for thousands or millions of items.'],['complexities/index.html#bigo','Big-O and Omega','Test the ceiling and the floor with random inputs.'],['complexities/index.html#memory','Memory','Watch the spare box in a swap and trade memory for time.'],['complexities/index.html#workit','Work it out','Find the complexity of six algorithms step by step.'],['complexities/index.html#puzzles','Puzzles','Check what you have learned.']],note:'These are tabs in the Time and Space Complexity lesson, under Labs on the website.'}]}],
key:[['Decomposition','Breaking a problem into smaller parts'],['Abstraction','Keeping the essential details and leaving out the rest'],['Structure diagram','Shows how a system is broken into sub-systems'],['Flowchart','A diagram of the steps in an algorithm'],['Pseudocode','Code-like statements that are not tied to one language'],['Linear search','Checks each item in order until the target is found or the list ends'],['Bubble sort','Compares neighbours and swaps them until no swaps are needed'],['Validation','Checks that data is reasonable and follows the rules'],['Verification','Checks that data was entered or copied accurately'],['Extreme data','The largest and smallest acceptable values'],['Boundary data','A limit value with the nearest value that is rejected'],['Trace table','Records the values of variables as an algorithm is followed']],
quiz:[['Which stage includes drawing flowcharts?',['Analysis','Design','Coding','Testing'],1,'Planning happens in design.'],['Which flowchart shape shows a decision?',['Rectangle','Parallelogram','Diamond','Oval'],2,'With yes and no exits.'],['Extreme data for 5 to 20 is…',['4 and 21','5 and 20','10 and 15','0 and 100'],1,'The largest and smallest accepted.'],['What does Total ← Total + 1 do?',['Totals the values','Counts','Finds the maximum','Compares'],1,'Adding 1 each time is counting.'],['After one full pass of an ascending bubble sort…',['The smallest item is first','The largest item is last','The list is always sorted','Nothing has moved'],1,'The largest value bubbles to the end.'],['A postcode must have 6 characters. Which check?',['Range','Length','Presence','Type'],1,'It counts the characters.'],['Entering an email address twice is…',['Validation','Double entry verification','A format check','Abstraction'],1,'The two entries are compared.'],['When is a new value written in a trace table?',['On every line','When a variable changes','Only at the end','Never'],1,'Record the changes.']],
exam:[{q:'Write an algorithm in pseudocode to input 20 temperatures and output the highest.',m:5,ms:['Loop that runs 20 times (1)','input inside the loop (1)','suitable initial value for the maximum (1)','comparison and update of the maximum (1)','output after the loop with a message (1)']},{q:'A program accepts a whole number of tickets from 1 to 8. Give one example each of normal, abnormal and extreme test data, and state the expected result.',m:6,ms:['Normal: any value from 1 to 8 (1), accepted (1)','Abnormal: such as 12 or "two" (1), rejected (1)','Extreme: 1 or 8 (1), accepted (1)']},{q:'Explain the difference between validation and verification.',m:2,ms:['Validation checks that data is reasonable or within set rules (1)','Verification checks that data has been copied accurately from the original (1)']}],
labs:[['algorithm-workshop/index.html','The Algorithm Workshop','Decomposition, patterns, abstraction, algorithms and ten puzzles.'],['algorithm-workshop/algorithms.html','Algorithm Simulator','Watch nine algorithms run, bubble sort and binary search included.'],['complexities/index.html','Time and space complexity','The full lesson behind the extension section: races, Big-O, memory and puzzles.'],['bebras/index.html','Beaver Logic','50 computational thinking puzzles with worked solutions.']]};
