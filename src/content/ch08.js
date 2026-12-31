module.exports={n:8,slug:'programming',title:'Programming',tag:'Turn a plan into instructions that run.',
hook:['What can you build from only three ideas?','Sequence, selection and iteration are enough to write any program. Find one of each in your favourite app.','Sequence: steps in order. Selection: a choice. Iteration: something that repeats.'],
obj:['Use variables, constants and the five data types','Use input, output, operators and library routines','Write sequence, selection, iteration and nested statements','Total, count and handle strings','Write procedures and functions with parameters','Use 1D and 2D arrays and read and write files'],
sections:[
{id:'8.1–8.3',title:'Variables, types, input and output',w:[['types','Which data type?','Choose the best type for each piece of data.']],blocks:[
{t:'vs',title:'Variable or constant?',a:['Variable',['A named store in memory','Its value can change while the program runs','DECLARE Score : INTEGER','Score ← 0']],b:['Constant',['A named store in memory','Its value cannot change while the program runs','CONSTANT Pi ← 3.142','Change it once and it changes everywhere']],note:'Use meaningful identifiers. Score tells a reader much more than S.'},
{t:'table',title:'Five data types',head:['Type','Holds','Python','Example'],rows:[['INTEGER','A whole number','int','42'],['REAL','A number with a decimal part','float','3.75'],['CHAR','A single character','str','\'A\''],['STRING','Text','str','"Mangalore"'],['BOOLEAN','TRUE or FALSE','bool','TRUE']],note:'Phone numbers are strings: they start with 0 and are never added together.'},
{t:'code',title:'Input, process, output',code:`CONSTANT Rate ← 85
DECLARE Dollars : REAL
OUTPUT "Amount in dollars"
INPUT Dollars
OUTPUT "In rupees: ", Dollars * Rate`,run:{in:['3'],out:['Amount in dollars','In rupees: 255']},points:['Tell the user what to type before each input.','Store every input in a variable.','Label the output so that the number means something.'],py:`RATE = 85
dollars = float(input("Amount in dollars "))
print("In rupees:", dollars * RATE)`,note:'The rate is an example value, not a live exchange rate.'}]},
{id:'8.4',title:'Operators',blocks:[
{t:'table',title:'Arithmetic operators',head:['Operator','Does','Example','Result'],rows:[['+  −','Add, subtract','9 − 4','5'],['*  /','Multiply, divide','9 / 2','4.5'],['^','Raise to a power','2 ^ 5','32'],['MOD','Remainder after division','MOD(17, 5)','2'],['DIV','Whole-number part of a division','DIV(17, 5)','3']],note:'The glossary in the coursebook says 5 MOD 2 = 2. The correct value is 1.'},
{t:'table',title:'Comparison and Boolean operators',head:['Operator','Meaning','Example that is TRUE'],rows:[['=   <>','Equal to, not equal to','3 <> 4'],['<   <=','Less than, less than or equal to','5 <= 5'],['>   >=','Greater than, greater than or equal to','9 > 2'],['AND','Both must be TRUE','5 > 1 AND 2 < 3'],['OR','At least one must be TRUE','5 > 9 OR 2 < 3'],['NOT','Reverses the value','NOT (5 > 9)']],note:'Write Mark >= 0 AND Mark <= 100, never Mark >= 0 AND <= 100.'}]},
{id:'8.5–8.6',title:'Sequence and selection',blocks:[
{t:'code',title:'IF: choose between paths',code:`INPUT Temperature
IF Temperature > 30
  THEN
    OUTPUT "Fan on"
  ELSE
    IF Temperature < 18
      THEN
        OUTPUT "Heater on"
      ELSE
        OUTPUT "All fine"
    ENDIF
ENDIF`,run:{in:['16'],out:['Heater on']},points:['Only one path runs.','An IF inside another IF is a nested statement.','Every IF needs its own ENDIF.'],py:`t = float(input())
if t > 30:
    print("Fan on")
elif t < 18:
    print("Heater on")
else:
    print("All fine")`},
{t:'code',title:'CASE: one value, many options',code:`INPUT Choice
CASE OF Choice
  1 : OUTPUT "New game"
  2 : OUTPUT "Load game"
  3 : OUTPUT "Settings"
  OTHERWISE OUTPUT "Not on the menu"
ENDCASE`,run:{in:['2'],out:['Load game']},points:['Compares one variable with a list of values.','OTHERWISE runs if nothing matches.','Easier to read than a long chain of IF statements.'],py:`choice = int(input())
match choice:
    case 1: print("New game")
    case 2: print("Load game")
    case 3: print("Settings")
    case _: print("Not on the menu")`,note:'The coursebook says that Python has no CASE. Python 3.10 (2021) added match.'}]},
{id:'8.7–8.9',title:'Iteration, totalling and counting',w:[['runner8','Pseudocode playground','Write and run Cambridge-style pseudocode in the browser. Choose an example or start your own.']],blocks:[
{t:'table',title:'Three loops, three uses',head:['Loop','Condition is checked','Use it when'],rows:[['FOR … TO … NEXT','Count-controlled','You know how many times'],['WHILE … DO … ENDWHILE','Before each pass (pre-condition)','It may need to run zero times'],['REPEAT … UNTIL','After each pass (post-condition)','It must run at least once']],note:'WHILE continues as long as the condition is TRUE. REPEAT stops when the condition becomes TRUE.'},
{t:'code',title:'The same count in three ways',code:`FOR N ← 1 TO 3
  OUTPUT N
NEXT N

N ← 1
WHILE N <= 3 DO
  OUTPUT N
  N ← N + 1
ENDWHILE

N ← 1
REPEAT
  OUTPUT N
  N ← N + 1
UNTIL N > 3`,run:{in:[],out:['1','2','3','1','2','3','1','2','3']},points:['The FOR loop changes N for you.','WHILE and REPEAT need a line that changes N, or they never end.','The WHILE and REPEAT conditions are opposites.']},
{t:'code',title:'Loop until the user stops',code:`Total ← 0
Count ← 0
OUTPUT "Enter prices, 0 to stop"
INPUT Price
WHILE Price <> 0 DO
  Total ← Total + Price
  Count ← Count + 1
  INPUT Price
ENDWHILE
OUTPUT Count, " items cost ", Total`,run:{in:['20','35.5','4.5','0'],out:['Enter prices, 0 to stop','3 items cost 60']},points:['Input once before the loop and again at the end of it.','The stop value 0 is never added or counted.','Total and Count work together to give an average.'],note:'The averages on page 171 of the coursebook count the final 0 as an item. This pattern avoids that.'}]},
{id:'8.10–8.11',title:'Strings and nested statements',blocks:[
{t:'table',title:'String handling',head:['Task','Pseudocode','Result'],rows:[['Length','LENGTH("Mango")','5'],['Part of a string','SUBSTRING("Mango", 1, 3)','"Man"'],['Upper case','UCASE("Mango")','"MANGO"'],['Lower case','LCASE("Mango")','"mango"']],note:'Cambridge pseudocode counts the first character as 1. Python counts it as 0. SUBSTRING takes the start and the number of characters.'},
{t:'code',title:'Nested: a loop with a decision inside',code:`INPUT Sentence
Spaces ← 0
FOR P ← 1 TO LENGTH(Sentence)
  IF SUBSTRING(Sentence, P, 1) = " "
    THEN
      Spaces ← Spaces + 1
  ENDIF
NEXT P
OUTPUT Spaces + 1, " words"`,run:{in:['Mangoes grow on trees'],out:['4 words']},points:['The IF runs once for each character.','SUBSTRING picks out one character.','Three spaces separate four words.','You will not need more than three levels of nesting.'],py:`sentence = input()
spaces = 0
for letter in sentence:
    if letter == " ":
        spaces = spaces + 1
print(spaces + 1, "words")`,note:'Ask what goes wrong if someone types two spaces between words.'}]},
{id:'8.12–8.14',title:'Subroutines, library routines and maintainable code',blocks:[
{t:'vs',title:'Procedure or function?',a:['Procedure',['A named block of code that does a job','Does not return a value','Run with CALL','CALL ShowMenu()']],b:['Function',['A named block of code','Always returns one value','Used inside an expression','Area ← GetArea(4, 5)']],note:'Define both before the main program.'},
{t:'code',title:'Parameters pass data in',code:`FUNCTION Square(N : INTEGER) RETURNS INTEGER
  RETURN N * N
ENDFUNCTION

PROCEDURE Line(Size : INTEGER)
  Text ← ""
  FOR I ← 1 TO Size
    Text ← Text & "*"
  NEXT I
  OUTPUT Text
ENDPROCEDURE

CALL Line(5)
OUTPUT "6 squared is ", Square(6)`,run:{in:[],out:['*****','6 squared is 36']},points:['N and Size are parameters.','The values 5 and 6 are sent when each subroutine is used.','Write once, use many times, fix in one place.'],py:`def square(n):
    return n * n

def line(size):
    print("*" * size)

line(5)
print("6 squared is", square(6))`},
{t:'cards',title:'Scope and library routines',items:[['Local variable','Exists only inside the subroutine where it is declared.'],['Global variable','Can be used anywhere in the program.'],['ROUND(x, places)','Rounds to a number of decimal places. ROUND(4.8293, 2) is 4.83.'],['RANDOM()','A random number from 0 to 1. ROUND(RANDOM() * 6, 0) gives 0 to 6.']],note:'The coursebook uses RANDOM(1, 100) and says ROUND(4.8293, 2) is 4.82. The syllabus form has no parameters for RANDOM, and the rounded value is 4.83.'},
{t:'cards',title:'Programs other people can understand',items:[['Meaningful identifiers','TotalMarks, not X.'],['Comments','Explain why a section exists. Start with //'],['Subroutines','One job in each, with a clear name.'],['Indentation','Shows which code belongs inside a loop or IF.']]}]},
{id:'8.15',title:'Arrays',w:[['array2d','Seat finder','Click a seat to see its two indexes and the code that reaches it.']],blocks:[
{t:'code',title:'1D array: a list under one name',code:`DECLARE Score : ARRAY[1:5] OF INTEGER
FOR I ← 1 TO 5
  INPUT Score[I]
NEXT I
OUTPUT "First: ", Score[1]
OUTPUT "Last: ", Score[5]`,run:{in:['7','9','4','8','10'],out:['First: 7','Last: 10']},points:['All the elements have the same data type.','The index gives the position.','A loop variable can be the index.','The first index can be 1 or 0. Say which you use.'],py:`score = []
for i in range(5):
    score.append(int(input()))
print("First:", score[0])
print("Last:", score[4])`,note:'Python indexes start at 0, so the fifth item is score[4].'},
{t:'code',title:'2D array: rows and columns',code:`DECLARE Mark : ARRAY[1:2, 1:3] OF INTEGER
FOR Row ← 1 TO 2
  FOR Col ← 1 TO 3
    INPUT Mark[Row, Col]
  NEXT Col
NEXT Row
FOR Row ← 1 TO 2
  Total ← 0
  FOR Col ← 1 TO 3
    Total ← Total + Mark[Row, Col]
  NEXT Col
  OUTPUT "Student ", Row, " total ", Total
NEXT Row`,run:{in:['5','6','7','8','9','10'],out:['Student 1 total 18','Student 2 total 27']},points:['Two indexes: row first, then column.','Use nested loops to visit every element.','Total is reset to 0 for each row.']}]},
{id:'8.16',title:'File handling',blocks:[
{t:'code',title:'Files keep data after the program ends',code:`OPENFILE "best.txt" FOR WRITE
WRITEFILE "best.txt", "Asha 97"
CLOSEFILE "best.txt"

OPENFILE "best.txt" FOR READ
READFILE "best.txt", Line
CLOSEFILE "best.txt"
OUTPUT Line`,run:{in:[],out:['Asha 97']},points:['Always open, use, then close.','Opening for WRITE replaces what was there.','Variables are lost when a program stops. Files are not.'],py:`with open("best.txt", "w") as f:
    f.write("Asha 97")

with open("best.txt") as f:
    line = f.read()
print(line)`,note:'You only need single items of data or one line of text.'},
{t:'try',title:'Programming',qs:[['What is MOD(23, 4) and DIV(23, 4)?','3 and 5'],['Which loop always runs at least once?','REPEAT … UNTIL'],['What is SUBSTRING("Computer", 4, 3)?','"put"'],['Give one benefit of using a constant.','Its value is changed in one place only, and cannot be changed by accident.']]}]}],
key:[['Variable','A named store whose value can change while a program runs'],['Constant','A named store whose value cannot change while a program runs'],['Selection','Chooses which code to run, using IF or CASE'],['Iteration','Repeats code'],['Pre-condition loop','Checks its condition before each pass, so may run zero times'],['Post-condition loop','Checks its condition after each pass, so runs at least once'],['Procedure','A subroutine that does not return a value'],['Function','A subroutine that returns a value'],['Parameter','A value passed to a subroutine'],['Local variable','Can be used only in the subroutine where it is declared'],['Array','A set of items of the same data type under one identifier'],['Index','The position of an element in an array']],
quiz:[['Best data type for the price 49.99?',['INTEGER','REAL','CHAR','BOOLEAN'],1,'It has a decimal part.'],['What is MOD(20, 6)?',['2','3','3.33','14'],0,'6 × 3 = 18, remainder 2.'],['Which loop suits “exactly 12 times”?',['FOR','WHILE','REPEAT','CASE'],0,'Count-controlled.'],['REPEAT … UNTIL X = 5 stops when…',['X = 5 is FALSE','X = 5 is TRUE','X is 0','It never stops'],1,'It repeats until the condition is TRUE.'],['What does LENGTH("a b") return?',['1','2','3','4'],2,'A space is a character.'],['What is the difference between a function and a procedure?',['A function returns a value','A procedure has parameters','A function cannot use loops','There is none'],0,'Both can have parameters.'],['In Mark[2, 5], the 2 is usually…',['The column','The row','The value','The size'],1,'Row first, then column.'],['Opening an existing file for WRITE…',['Adds to it','Replaces its contents','Only reads it','Renames it'],1,'The old data is lost.'],['Which line makes a program easier to maintain?',['X ← Y * Z','Cost ← Price * Quantity','A1 ← A2 * A3','All the same'],1,'Meaningful identifiers.']],
exam:[{q:'Write a function in pseudocode called IsEven that takes an integer as a parameter and returns TRUE if it is even and FALSE if it is not.',m:4,ms:['FUNCTION header with a parameter and RETURNS BOOLEAN (1)','use of MOD(Number, 2) (1)','selection that compares the result with 0 (1)','RETURN of the correct Boolean value and ENDFUNCTION (1)']},{q:'An array Temp[1:7] stores the temperature for each day of a week. Write pseudocode to output how many days were above 30.',m:4,ms:['Count set to 0 (1)','loop from 1 to 7 (1)','IF Temp[Index] > 30 THEN add 1 to Count (1)','output Count after the loop (1)']},{q:'Explain two ways to make a program easier to maintain.',m:4,ms:['Meaningful identifiers (1) so the purpose of each variable is clear (1)','Comments (1) that explain what a section does (1)','Subroutines (1) so code is changed in one place (1). Maximum 4 marks']}],
labs:[['complexities/index.html#loops','Algorithms are mostly loops','Watch one loop, nested loops and a halving loop count their steps.'],['algorithm-workshop/concept-gauss.html','Adding 1 to 200 the smart way','Totalling with a loop, then with a clever formula.']]};
