## **Chapter 4 Summary** 

This chapter was all about robot navigation, experimenting with many different programming approaches and employing some robotics and engineering skills: 

##### **Programming** 

- Simplifying navigation by creating custom functions for frequently-used maneuver code, and how to call those functions 

- How to use counted **`for`** loops with step increments in maneuver code 

- What parameters are, and how to write functions and function calls that use them 

- How a local variable can be created as a parameter in a function declaration 

- How to declare, initialize, and use the Arduino language’s **`int`** and **`char`** arrays, taking advantage of the Arduino library’s **`sizeof`** function 

- How to manage program flow control, using **`do-while`** and **`switch/case`** 

- How to use the post increment operator ( **`++`** )  in conditional loops 

- How to use the not-equal comparison operator ( **`!=`** ) as a condition in a loop 

- Writing sketches to play a sequence of notes on the piezospeaker 

- Writing sketches using several different program strategies to perform the same maneuver sequences 

##### **Robotics Skills** 

- How basic rolling-robot maneuvers are accomplished by controlling wheel speed and direction 

- What the differences are between gradual turns, pivot-turns, and rotating-inplace turns, and what wheel speed/direction combinations make these turns. 

- What speed ramping is, how to use it so your robot moves smoothly into and out of maneuvers,  and how ramping is beneficial to your BOE Shield-Bot 

- What dead reckoning is, in the context of entry-level robotics navigation 

- Controlling robot maneuver run-time to make the BOE Shield-Bot travel a predetermined distance or to rotate to a particular angle 

- Compensating for hardware variance by adjusting servo speeds for straight travel 

##### **Engineering Skills** 

- Making observations and measurements to derive constants for a simple formula that characterizes the cause-and-effect relationship between system input and system output. (Yes it sounds fancy, but that’s what you did with that ruler.) 

- The difference between a hardware adjustment and a software adjustment 

- What an iterative process is, and using it for testing software adjustments 

## **Chapter 4 Challenges** 

#### **Questions** 

1. What direction does the left wheel have to turn to make the BOE Shield-Bot go forward? What direction does the right wheel have to turn? 

2. When the BOE Shield-Bot pivots on one wheel to the left, what are the wheels doing?  What code do you need to make the BOE Shield-Bot pivot left? 

3. If your BOE Shield-Bot veers slightly to one side when you are running a sketch to make it go straight ahead, how do you correct this?  What command needs to be adjusted and what kind of adjustment should you make? 

4. If your BOE Shield-Bot travels 11 in/s, how many milliseconds will it take to make it travel 36 inches? 

5. Why does a **`for`** loop that ramps servo speed need **`delay(20)`** in it? 

6. What kind of variable is great for storing multiple values in lists? 

7. What kind of loops can you use for retrieving values from lists? 

8. What statement can you use to select a particular variable and evaluate it on a case-by-case basis and execute a different code block for each case? 

9. What condition can you append to a **`do-loop`** ? 

#### **Exercises** 

1. Write a routine that makes the BOE Shield-Bot back up at full speed for 2.5 seconds. 

2. Let’s say that you tested your servos and discovered that it takes 1.2 seconds to make a 180° turn with right-rotate.  With this information, write routines to make the BOE Shield-Bot perform 30, 45, and 60 degree turns. 

3. Write a routine that makes the BOE Shield-Bot go straight forward, then ramp into and out of a pivoting turn, and then continue straight forward. 

#### **Projects** 

1. It is time to fill in column 3 of the writeMicroseconds table on page 69.  To do this, modify the **_`us`_** arguments in the **`writeMicroseconds`** calls in the ForwardThreeSeconds sketch using each pair of values from column 1.  Record your BOE Shield-Bot’s resultant behavior for each pair in column 3.  Once completed, this table will serve as a reference guide when you design your own custom BOE Shield-Bot maneuvers. 

2. The diagram shows two simple courses. Write a sketch that will make your BOE Shield-Bot navigate along each figure.  Assume straight-line distances (the triangle’s sides and the diameter of the circle) are either 1 yard or 1 meter. 

![](images/sb-p141-1.png)

![](images/sb-p141-2.png)

![](images/sb-p141-3.png)
