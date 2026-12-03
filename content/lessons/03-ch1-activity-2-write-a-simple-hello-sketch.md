## **Activity 2: Write a Simple "Hello!" Sketch** 

Let's start programming! If you are using Arduino IDE, continue below. If you are using codebender : edu, turn to Try it with codebender : edu on page 19. 

### **Try It with Arduino IDE Software** 

Here is a screen capture of the Arduino Development Environment. The edit pane contains a simple program, called a sketch, that sends a “Hello!” message to the Serial Monitor window on the right. 

 Open your Arduino software and carefully type in the code: 

![](images/sb-0018-02.png)

- Be sure you have capitalized “Serial” both times, or the sketch won’t work. 

- Also, notice in the figure that the sketch uses parentheses **`()`** and curly braces **`{}`** . Be sure to use the right ones in the right places! 

- Click the Verify button to make sure your code doesn’t have any typing errors. 

- Look for the “Binary sketch size” text in the message pane. 

- If it’s there, your code compiled and is ready to load to the Arduino. 

- If there’s a list of errors instead, it’s trying to tell you it can’t compile your code. So, find the typing mistake and fix it! 

- Click the arrow button to upload the sketch and run it on the Arduino. The status line under your code will display “Compiling sketch…,”  “Uploading…,” and then “Done uploading.” 

- After the sketch is done uploading, click the Serial Monitor button. 

- If the Hello message doesn’t display as soon as the Serial Monitor window opens, check for the “9600 baud” setting in the lower right corner of the monitor. 

- Use File → Save to save your sketch.  Give it the name HelloMessage. 

If you’ve successfully run the code and verified the output in the Serial Terminal, you are ready to see How the Hello Sketch Code Works on page 20. 

### **Try it with codebender : edu** 

If you've never used codebender : edu before, take the time to register for a new account.  If you are a student, your instructor may have already registered for your class, and would supply a link for your class to share. 

- Take a look at the screen capture of the codebender : edu environment and its Serial Monitor on the next page. 

**FYI:** To keep things simple, after this section, the rest of the Shield Robot tutorials will feature directions and screen captures for the Arduino IDE software. 

- If your Arduino Uno is not already plugged into your computer, do so now. 

- In a browser, go to your codebender : edu page. 

- Type in the following code: 

```cpp
void setup()
{
  Serial.begin(9600);
  Serial.print("Hello!");
}
void loop()
{
  // Add code that repeats automatically here.
}
```

- Be sure you have capitalized “Serial” both times, or the sketch won’t work. 

- Also, notice that the sketch uses parentheses **`()`** and curly braces **`{}`** . Be sure to use the right ones in the right places! 

- Verify that the code is written correctly by clicking the Verify button. 

- Choose Arduino Uno (or the board you are using). 

- Select your Arduino's COM port is from the dropdown. 

- Open the Serial Monitor pane by clicking the Serial Monitor button. 

- Once the above steps are completed successfully and your code is verified to be correct, click Run. 

- Your Serial Monitor should be set to 9600 baud , then click the Connect button. 

- Watch the Hello message appear in the Serial Monitor! 

- Click the far right menu and choose Save to download your sketch. 

- Choose Open from this menu to re-open your sketch. Or, navigate to the unzipped example code archive you downloaded previously to open sketches used in this book. 

![](images/sb-p020-1.png)

![](images/sb-p020-2.png)

#### **How the Hello Sketch Code Works** 

A _function_ is a container for statements (lines of code) that tell the Arduino to do certain jobs.  The Arduino language has two built-in functions: **`setup`** and **`loop`** . The **`setup`** function is shown below.  The Arduino executes the statements you put between the **`setup`** function’s curly braces, but only once at the beginning of the sketch. 

In this example, both statements are _function calls_ to functions in the Arduino’s built-in, prewritten Serial code library: **`Serial.begin(`** **_`speed`_** **`)`** and **`Serial.print(`** **_`val`_** **`)`** . Here, **_`speed`_** and **_`val`_** are _parameters_ , each describing a value that its function needs passed to it to do its job.  The sketch provides these values inside parentheses in each function call. 

**`Serial.begin(9600);`** passes the value 9600 to the **_`speed`_** parameter. This tells the Arduino to get ready to exchange messages with the Serial Monitor at a data rate of 9600 bits per second.  That’s 9600 binary ones or zeros per second, and is commonly called a _baud rate_ . 

![](images/sb-p021-3.png)

**`Serial.print(`** **_`val`_** **`);`** passes the message “Hello!” to the **_`val`_** parameter.  This tells the Arduino to send a series of binary ones and zeros to the Serial Monitor. The monitor decodes and  displays that serial bitstream as the  “Hello!” message. 

![](images/sb-p021-2.png)

After the **`setup`** function is done, the Arduino automatically skips to the **`loop`** function and starts doing what the statements in its curly braces tell it to do.  Any statements in **`loop`** will be repeated over and over again, indefinitely.  Since all this sketch is supposed to do is print one "Hello!" message, the **`loop`** function doesn’t have any actual commands. There’s just a notation for other programmers to read, called a _comment_ .  Anything to the right of **`//`** on a given line is for programmers to read, not for the Arduino software’s compiler.  (A _compiler_ takes your sketch code and converts it into numbers—a microcontroller’s native language.) 

![](images/sb-p021-4.png)

**What is** **`void` ?** Why do these functions end in **`()`** ? The first line of a function is its _definition_ , and it has three parts: return type, name, and parameter list. For example, in the function **`void setup`** () the return type is void, the name is setup, and the parameter list is empty – there’s nothing inside the parentheses **`()`** . Void means ‘nothing’—when another function calls **`setup`** or **`loop`** , these functions would not return a value.  An empty parameter list means that these functions do not need to receive any values when they are called to do their jobs. 

### **Modify the Sketch to Repeat** 

Microcontroller programs generally run in a loop, meaning that one or more statements are repeated over and over again.  Remember that the **`loop`** function automatically repeats any code in its _block_ (the statements in between its curly braces). 

Let’s try moving **`Serial.print("Hello!");`** to the **`loop`** function.  To slow down the rate at which the messages repeat, let’s also add a pause with the built-in **`delay(`** **_`ms`_** **`)`** function. 

![](images/sb-p022-1.png)

![](images/sb-p023-1.png)

- Save HelloMessage as HelloRepeated. 

- Move **`Serial.print("Hello!");`** from **`setup`** to the **`loop`** function . 

- Add **`delay(1000);`** on the next line. 

- Compare your changes to the figure and verify that they are correct. 

- Run the sketch on the Arduino and then open the Serial Monitor again. 

The added line **`delay(1000)`** passes the value 1000 to the **`delay`** function’s **_`ms`_** parameter. It’s requesting a delay of 1000 milliseconds.  1 ms is 1/1000 of a second.  So, **`delay(1000)`** makes the sketch wait for 1000/1000 = 1 second before letting it move on to the next line of code. 

### **Hello Messages on New Lines** 

How about having each "Hello!" message on a new line?  That would make the messages scroll down the Serial Monitor, instead of across it.  All you have to do is change **`print`** to **`println`** , which is short for ‘print line.’ 

- Change **`Serial.print("Hello!")`** to **`Serial.println("Hello!")`** . 

- Run the modified sketch and watch it print each "Hello!" message on a new line. 

### **Open the Arduino Reference** 

Still have questions?  Try the Arduino Language Reference.  It’s a set of pages with links you can follow to learn more about **`setup`** , **`loop`** , **`print`** , **`println`** , **`delay`** , and lots of other functions you can use in your sketches. 

- If you are using the Arduino IDE, click Help and select Reference. 

- If you are using codebender : edu,  go to the following web address: https://www.arduino.cc/en/Reference/HomePage 

Try looking up whichever term you might have a question about.  You’ll find **`setup`** , **`loop`** , and **`delay`** on the main reference page. 

If you’re looking for links to **`print`** or **`println`** , you’ll have to find and follow the **`Serial`** link first.
