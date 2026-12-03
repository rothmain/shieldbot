# **Chapter 1. Your Shield-Bot's Brain** 

 Parallax Inc.’s BOE Shield-Bot robot is the focus of the activities and projects in this book. The robot’s Board of Education Shield mounts on a metal chassis along with servo motors, wheels, and a battery pack.  An Arduino Uno module—the programmable brain—plugs in underneath the BOE Shield. 

###### _The Arduino Uno brain…_ 

_…which mounts on the chassis to make a BOE Shield-Bot_ 

The activities in this tutorial will guide you through building the mechanical parts and circuits that make the BOE Shield-Bot work. Then, you’ll write simple programs that make the Arduino and your robot do four essential robotic tasks: 

- Monitor sensors to detect the world around it 

- Make decisions based on what it senses 

- Control its motion (by operating the motors that make its wheels turn) 

- Exchange information with its roboticist (that will be you!) 

## **Robot Kit and Software Options** 

To do the activities in this tutorial, you will need both hardware and software. 

### **Robot Shield Kit Options** 

- Robot Shield Kit with Arduino (includes Arduino Uno and USB A-B cable; #32335) 

- Robotics Shield Kit for Arduino (no Arduino nor USB A-B cable; #130-35000) 

**Boe-Bot Retrofit:** If you have a BASIC Stamp Boe-Bot robot, you can convert it to a Shield-Bot with a Retrofit Kit, available with an Arduino Uno (#910-32333) or without (#32333); USB programming cable sold separately (#805-00007). 

### **Arduino Module Options** 

The Arduino Uno is the preferred module for the Shield-Bot robot. 

This tutorial was also tested with a Duemilanove and original Mega. These Arduino modules automatically decide whether to draw power from USB or an external source (like the Shield-Bot’s battery pack). 

**Older Arduino Models are not guaranteed to work** . If you have one, you may have to set its power selection jumper.  (Don’t worry about this if you have an Uno, Duemilanove, or Mega.) The circuit is labeled PWR_SEL.  It is three pins with a small cover called a shunt that slides over two of three pins.  For now, make the shunt cover the USB and center pins.  Later, when you switch to using the Shield-Bot’s battery <u>pack, move the shunt to cover the EXT pin and center pin instead.</u> 

### **Software Options** 

This tutorial requires the Arduino language 1.0 or higher. There are two recommended software options for using this language. 

- **Arduino IDE** is a development environment software package that gets installed on your computer, and you do not have to be online to use it. 

- **Codebender : edu** is a very easy to use, web-browser-based editor for Arduino sketches. It offers classroom subscriptions, and it is accessible online from a variety of operating systems and browsers. 

If this is your first time using an Arduino, Activity #1 will help you get started with your choice of software, connecting your hardware, and testing your programming connection. The rest of this chapter includes a series of example programs (called _sketches_ ) that introduce common programming concepts.  The sketches will do some of the most basic yet important things for a robot: 

- Say “Hello!” 

- Store and retrieve values 

- Solve math problems 

- Make decisions 

- Count and control repetitions 

These examples don’t require interaction with external circuits.  In later chapters you will start building circuits and make your robot move.  You will also learn additional programming techniques like keeping lists of values and writing pieces of reusable code. 

## **Check Your Hardware** 

Before continuing, is a good idea to make sure you have all of the correct parts to build and program your Shield-Bot. Use the pictures and part numbers on the following pages to double-check the robot chassis parts, small hardware, and electronic components. If you need anything, contact sales@parallax.com. (Kit parts and quantities subject to change without notice). 

![](images/sb-p011-1.png)

![](images/sb-p011-2.png)

![](images/sb-p011-3.png)

Arduino Uno module (#32330). Included in #32335 & #910-32333 only 

USB A to B Cable (#805-00007). Included in #32335 only 

Parallax Board of Education Shield (#35000) 

![](images/sb-p012-3.png)

### **Shield-Bot Chassis Parts** 

![](images/sb-p012-1.png)

In Chapter 3, you will build your Shield-Bot on an aluminum chassis. It will use 5 AA batteries for a power supply. 

Wheels will connect to servo motors to drive the Shield-Bot, and a tail wheel ball will attach to the chassis with a cotter pin. Note that the wheel and tire styles have changed over time. Yours may look different; that's okay. 

![](images/sb-p012-2.png)

### **Shield-Bot Hardware** 

A bag of hardware supplies everything you will need to assemble your robot in Chapter 3, shown below. There will be some spare parts left over and not pictured— that is okay!   Note that both regular nuts and Nylon-core lock-nuts are provided; you may choose to use either one. Replacement Robot Hardware Refresher Packs (#570-35000) are also sold separately. 

![](images/sb-p013-1.png)

(1) 1/16” cotter pin (#700-00023) 

(4) 1” round 4-40 aluminum standoffs (#700-00060) 

(8) 3/8” 4-40 pan-head screws (#700-00002) 

(2) 1/2” round aluminum spacers (#713-00007) 

(2) 3/8” Nylon flat-head screws (#710-00046) 

(1) 3/32” rubber grommet (#700-00025) 

(8) 1/4” 4-40 pan-head screws (#700-00028) 

(2) #4 Nylon washers (#700-00015) 

(5) 7/8” 4-40 pan-head screws (#710-00007) 

(3) 4-40 Nylon nuts (#700-00036) 

(10) 4-40 steel nuts (#700-00003) 

(Nylon-core lock-nuts are also included for optional use (#700-00024) 

(3) 1/2” round Nylon spacers (#713-00051) 

### **Shield-Bot Electronics Parts** 

A bag of electronic components is included with your kit, pictured on the next two pages (though parts and quantities are subject to change without notice.)  You will use these parts to build circuits in almost every chapter of this book. These parts are available as the BoeBot and Shield-Bot Refresher Pack (#572-28132). 

Your Infrared Receivers may look different, since suppliers change over time.  If you ever need replacements, be sure to order the Infrared Receiver for Boe-Bot and Shield-Bot (#350-00039). 

![](images/sb-p014-1.png)

(8) 220 ohm resistors, 1/4 W, 5% (#150-02210) 220 Ω  = RED,  RED,  BROWN 

(4) 470 ohm resistors, 1/4 W, 5% (#150-04710) 470 Ω = YELLOW,  VIOLET,  BROWN 

- (4) 10 k-ohm resistors, 1/4 W, 5% (#150-01030) 10 kΩ = BROWN,  BLACK,  ORANGE 

- (2) 2 k-ohm resistors, 1/4 W, 5% (#150-02020) 

2 kΩ = RED,  BLACK,  RED 

- (2) 4.7 k-ohm resistors, 1/4 W, 5% (#150-04720) 

4.7 kΩ  = YELLOW,  VIOLET,  RED 

(2) 1 k-ohm resistors, 1/4 W, 5% (#150-01020) 

- 1 kΩ  = BROWN,  BLACK,  RED 

![](images/sb-p015-1.png)

(2) LEDs, infrared (#350-00003) 

(2) bags of 3” jumper wires (#800-00016) 

- (2) LED standoffs (#350-90000, use with #350-90001) 

- -or- 

- (2) LED shield bases (#350-90004, use with #350-90005) 

(2) 3-pin male-male headers (#451-00303) 

- (2) LED light shields (#350-90001, use with #350-90000) 

- -or- 

(2) tact switches, normally-open pushbuttons (#710-00007) 

- (2) LED shield caps (#350-90005, use with #350-90004) 

(1) piezospeaker (#900-000101) 

(2) whisker wires (#700-00056) 

(2) 0.1 µF capacitors (#200-01040) 

(2)  LEDs, red (#350-00006) 

(2) 7/8” 0.01 µF capacitors (#200-01031) 

(2) phototransistors (#350-00029) 

(2) infrared receivers for BoeBot or Shield-Bot (#350-00039)
