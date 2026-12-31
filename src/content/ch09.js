module.exports={n:9,slug:'databases',title:'Databases',tag:'Store it once, organise it well, then ask it questions.',
hook:['Find every student born in March who takes French','You have 1200 paper forms. How long would it take? What would you change about the forms to make it faster?','Ideas to draw out: one card for each student, the same boxes on every card, and one language for asking questions.'],
obj:['Define a single-table database from given requirements','Choose suitable data types for fields','Identify a primary key and explain why it is needed','Read and complete SQL that uses SELECT, FROM and WHERE','Sort results with ORDER BY','Use SUM, COUNT, AND and OR'],
sections:[
{id:'9.1',title:'Database structure',w:[['dbtypes','Choose the field type','Set the data type for each field in a pet clinic database.']],blocks:[
{t:'table',title:'One table, called Pets',head:['PetID','Name','Species','Age','Weight','Vaccinated'],rows:[['P01','Bruno','Dog','4','18.5','TRUE'],['P02','Mitzi','Cat','2','3.9','FALSE'],['P03','Coco','Parrot','11','0.4','TRUE'],['P04','Rex','Dog','9','31.0','TRUE'],['P05','Luna','Cat','7','4.6','TRUE'],['P06','Pip','Rabbit','1','1.8','FALSE']],note:'This table is used in every example in the chapter and in the SQL playground on the website.'},
{t:'cards',title:'Four words to describe it',items:[['Table','All the data about one type of thing. Here, pets.'],['Record','One row: everything about one pet.'],['Field','One column: a single fact, such as Age.'],['Primary key','A field with a different value in every record. Here, PetID.']],note:'Rows are records, columns are fields. Give learners a gesture for each.'},
{t:'table',title:'Data types for fields',head:['Data type','Use it for','Example'],rows:[['Text or alphanumeric','Letters, digits and symbols together','P01'],['Character','A single letter, digit or symbol','M'],['Boolean','One of two values','TRUE'],['Integer','A whole number','4'],['Real','A number with a decimal part','18.5'],['Date/time','A date, a time or both','14/03/2026']],note:'Telephone numbers are text.'},
{t:'worked',title:'Which field can be the primary key?',q:'Could Name be the primary key of the Pets table?',steps:['A primary key must be unique for every record.','Two dogs may both be called Bruno, so Name could repeat.','Species, Age, Weight and Vaccinated can repeat too.','PetID was created so that it never repeats.'],ans:'No. PetID is the primary key because it uniquely identifies each record.'},
{t:'try',title:'Database structure',qs:[['How many fields and records does Pets have?','6 fields and 6 records'],['Which data type suits Weight?','Real'],['What is the purpose of a primary key?','To uniquely identify each record']]}]},
{id:'9.2–9.4',title:'Asking questions with SQL',w:[['sql','SQL playground','Type a query and run it on the tables. Then try the challenges.']],blocks:[
{t:'code',title:'SELECT … FROM … WHERE',sql:true,code:`SELECT Name, Age
FROM Pets
WHERE Species = 'Dog';`,run:{rows:[['Bruno',4],['Rex',9]]},points:['SELECT: the fields to show, in this order.','FROM: the table to use.','WHERE: the condition that a record must meet.','Leave out WHERE to see every record.'],note:'Result: Bruno 4, Rex 9. The coursebook leaves out the commas between fields in some queries. Standard SQL needs them.'},
{t:'table',title:'Conditions for WHERE',head:['Operator','Example','Pets returned'],rows:[['=','Species = \'Cat\'','Mitzi, Luna'],['<>','Species <> \'Dog\'','Mitzi, Coco, Luna, Pip'],['<','Age < 4','Mitzi, Pip'],['<=','Age <= 4','Bruno, Mitzi, Pip'],['>','Weight > 10','Bruno, Rex'],['>=','Age >= 9','Coco, Rex']],note:'Text goes inside quotation marks. Numbers do not.'},
{t:'code',title:'AND needs both, OR needs one',sql:true,code:`SELECT Name
FROM Pets
WHERE Species = 'Cat' AND Vaccinated = TRUE;

SELECT Name
FROM Pets
WHERE Species = 'Parrot' OR Age < 3;`,run:{rows:[['Luna']],rows2:[['Mitzi'],['Coco'],['Pip']]},points:['The first query returns Luna.','The second returns Mitzi, Coco and Pip.','Write a full condition on each side of AND or OR.'],note:'Common slip: Species = Cat OR Dog. It must be Species = \'Cat\' OR Species = \'Dog\'.'}]},
{id:'9.5–9.7',title:'Sorting, adding and counting',blocks:[
{t:'code',title:'ORDER BY sorts the result',sql:true,code:`SELECT Name, Weight
FROM Pets
WHERE Weight > 2
ORDER BY Weight DESC;`,run:{rows:[['Rex',31],['Bruno',18.5],['Luna',4.6],['Mitzi',3.9]]},points:['DESC: largest first, or Z to A.','ASC: smallest first, or A to Z. This is the default.','ORDER BY comes last.'],note:'Result: Rex 31.0, Bruno 18.5, Luna 4.6, Mitzi 3.9.'},
{t:'code',title:'SUM adds, COUNT counts',sql:true,code:`SELECT SUM(Age)
FROM Pets
WHERE Species = 'Cat';

SELECT COUNT(PetID)
FROM Pets
WHERE Vaccinated = TRUE;`,run:{rows:[[9]],rows2:[[4]]},points:['SUM adds the values in a number field: 2 + 7 = 9.','COUNT counts the records that match: 4.','Both return a single value.'],note:'Ask for the difference between SUM(Age) and COUNT(Age) for cats: 9 and 2.'},
{t:'try',title:'SQL',qs:[['Write a query to show the names of all pets older than 5.','SELECT Name FROM Pets WHERE Age > 5;'],['What does SELECT COUNT(PetID) FROM Pets; return?','6'],['How would you list every species in alphabetical order?','SELECT Species FROM Pets ORDER BY Species ASC;']]}]}],
key:[['Database','An organised store of data'],['Table','Data about one type of thing, in rows and columns'],['Record','One row: all the data about one item'],['Field','One column: a single type of data'],['Primary key','A field that uniquely identifies each record'],['SQL','Structured Query Language, used to search and manage databases'],['SELECT','Chooses the fields to show'],['WHERE','Gives the condition that records must meet'],['ORDER BY','Sorts the results'],['SUM','Adds the values in a number field'],['COUNT','Counts the records that match']],
quiz:[['One row in a table is a…',['Field','Record','Key','Query'],1,'All the data about one item.'],['Which makes the best primary key for students?',['First name','Date of birth','Student number','Class'],2,'Only the number is always unique.'],['Which data type suits “Yes or No”?',['Text','Integer','Boolean','Real'],2,'Two possible values.'],['Which line chooses the table?',['SELECT','FROM','WHERE','ORDER BY'],1,'FROM table.'],['WHERE Age > 5 AND Age < 10 returns pets aged…',['5 to 10','6 to 9','Under 5','Any age'],1,'5 and 10 are not included, for whole numbers.'],['What does COUNT do?',['Adds values','Counts matching records','Sorts records','Finds the largest'],1,'SUM adds.'],['ORDER BY Name DESC gives…',['A to Z','Z to A','Shortest first','Random order'],1,'DESC means descending.'],['Where should ORDER BY go?',['First','Before FROM','Before WHERE','After WHERE'],3,'It is the last clause.']],
exam:[{q:'A gym stores data about its members: a membership number, name, date of birth, monthly fee and whether they have paid. State a suitable data type for each field and identify the primary key.',m:6,ms:['Membership number: text or integer (1)','Name: text (1)','Date of birth: date/time (1)','Monthly fee: real (1)','Paid: Boolean (1)','Primary key: membership number (1)']},{q:'Write an SQL statement to show the Name and Weight of all pets that are vaccinated, with the heaviest first.',m:4,ms:['SELECT Name, Weight (1)','FROM Pets (1)','WHERE Vaccinated = TRUE (1)','ORDER BY Weight DESC (1)']},{q:'Give the output of: SELECT SUM(Age) FROM Pets WHERE Species = \'Dog\' OR Species = \'Rabbit\';',m:1,ms:['14 (4 + 9 + 1) (1)']}],
labs:[['complexities/index.html#searching','Searching race','Why finding one record in a sorted list can be much faster.']]};
